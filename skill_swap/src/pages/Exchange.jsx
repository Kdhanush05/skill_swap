
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com").replace(/\/$/, "");

function Exchanges() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingRequestId, setUpdatingRequestId] = useState("");

  // Fetch requests only after Firebase has restored the current user's session.
  useEffect(() => {
    let active = true;
    let pollId;

    const loadRequests = async (firebaseUser) => {
      try {
        const token = await firebaseUser.getIdToken();
        const response = await axios.get(apiBaseUrl + "/api/exchanges/incoming", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active) {
          setRequests(response.data.requests || []);
          setLoadError("");
        }
      } catch (error) {
        console.error("Fetch requests error:", error);
        if (active) {
          setLoadError(error.response?.data?.message || "Unable to load exchange requests.");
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
      await loadRequests(firebaseUser);
      if (active) pollId = window.setInterval(() => loadRequests(firebaseUser), 15000);
    });

    return () => {
      active = false;
      if (pollId) window.clearInterval(pollId);
      unsubscribe();
    };
  }, [navigate]);

  // Accept or reject a request
  const updateRequest = async (requestId, status) => {
    setUpdatingRequestId(requestId);
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        setMessage("Please log in first.");
        return;
      }

      const token = await firebaseUser.getIdToken();

      const response = await axios.put(
        apiBaseUrl + "/api/exchanges/" + requestId,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRequests((previousRequests) =>
        previousRequests.filter((request) => request._id !== requestId)
      );

      setMessage(response.data.message);
    } catch (error) {
      console.error("Update request error:", error);
      setMessage(error.response?.data?.message || "Unable to update exchange request.");
    } finally {
      setUpdatingRequestId("");
    }
  };

  if (loading) {
    return <p className="loading-state" role="status">Loading exchange requests...</p>;
  }

  return (
    <div className="page-content exchanges-page">
      <section className="exchanges-hero">
        <div>
          <p className="eyebrow">MAKE A CONNECTION</p>
          <h1>Exchange requests</h1>
          <p className="page-subtitle">Review incoming offers and decide what you would like to learn together.</p>
        </div>
        <div className="exchange-count" aria-label={`${requests.length} pending requests`}>
          <span>{requests.length}</span>
          <small>pending<br />requests</small>
        </div>
      </section>

      <div className="exchange-section-heading">
        <div>
          <p className="eyebrow">YOUR INBOX</p>
          <h2>Incoming requests</h2>
        </div>
        <span className="exchange-section-count">{requests.length} {requests.length === 1 ? "request" : "requests"}</span>
      </div>

      {loadError && <p className="exchange-feedback" role="alert">{loadError}</p>}
      {message && <p className="exchange-feedback" role="status">{message}</p>}

      {requests.length === 0 ? (
        loadError ? null : (
          <section className="exchange-empty-card">
            <span className="exchange-empty-mark" aria-hidden="true">↔</span>
            <p className="eyebrow">ALL CAUGHT UP</p>
            <h2>No pending requests</h2>
            <p>When someone suggests a skill swap, their offer will show up here.</p>
          </section>
        )
      ) : (
        <section className="exchange-list" aria-label="Incoming exchange requests">
          {requests.map((request) => {
            const isUpdating = updatingRequestId === request._id;
            return (
              <article className="exchange-card" key={request._id}>
                <div className="exchange-card-heading">
                  <div className="exchange-requester">
                    <span className="exchange-avatar" aria-hidden="true">
                      {(request.requesterName || request.requesterUid || "S").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="eyebrow">REQUEST FROM</p>
                      <h3>{request.requesterName || request.requesterUid}</h3>
                    </div>
                  </div>
                  <span className="exchange-pending"><span aria-hidden="true" /> Pending</span>
                </div>

                <div className="exchange-swap" aria-label={`${request.offeredSkill} offered for ${request.requestedSkill}`}>
                  <div className="exchange-skill exchange-skill--offer">
                    <span className="exchange-skill-label">THEY CAN TEACH</span>
                    <strong>{request.offeredSkill}</strong>
                  </div>
                  <span className="exchange-swap-arrow" aria-hidden="true">↔</span>
                  <div className="exchange-skill exchange-skill--learn">
                    <span className="exchange-skill-label">THEY WANT TO LEARN</span>
                    <strong>{request.requestedSkill}</strong>
                  </div>
                </div>

                <div className="exchange-message">
                  <span className="exchange-message-label">MESSAGE</span>
                  <p>{request.message || "No message included."}</p>
                </div>

                <div className="exchange-actions">
                  <button
                    className="exchange-button exchange-button--reject"
                    type="button"
                    onClick={() => updateRequest(request._id, "rejected")}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Decline"}
                  </button>
                  <button
                    className="exchange-button exchange-button--accept"
                    type="button"
                    onClick={() => updateRequest(request._id, "accepted")}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Accept request"}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default Exchanges;
