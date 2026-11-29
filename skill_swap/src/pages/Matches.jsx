import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Matches() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const sendRequest = async (matchedUser) => {
    const options = matchedUser.exchangeOptions || [];
    if (options.length === 0) {
      alert("No compatible skill swaps are available. Refresh your matches and try again.");
      return;
    }

    const optionList = options
      .map((option, index) => (index + 1) + ". You teach " + option.offeredSkill + " and learn " + option.requestedSkill)
      .join("\n");
    const selection = window.prompt("Choose the skills for this exchange:\n" + optionList + "\n\nEnter the option number to continue.", "1");
    if (selection === null) return;

    const selectedIndex = Number(selection.trim()) - 1;
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= options.length) {
      alert("Enter a valid option number.");
      return;
    }
    const selectedOption = options[selectedIndex];

    const message = window.prompt("Write a message (optional):") || "";

    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        alert("Please log in first.");
        return;
      }

      const token = await firebaseUser.getIdToken();
      const apiBaseUrl = import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";
      const response = await axios.post(
        apiBaseUrl.replace(/\/$/, "") + "/api/exchanges",
        {
          recipientUid: matchedUser.firebaseUid,
          offeredSkill: selectedOption.offeredSkill,
          requestedSkill: selectedOption.requestedSkill,
          message,
        },
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );

      alert(response.data.message);
    } catch (error) {
      console.error("Send request error:", error);
      alert(error.response?.data?.message || "Failed to send exchange request.");
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const token = await firebaseUser.getIdToken();
        const apiBaseUrl = import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";
        const response = await axios.get(
          apiBaseUrl.replace(/\/$/, "") + "/api/matches",
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        setMatches(response.data.matches || []);
      } catch (error) {
        console.error("Fetch matches error:", error);
        setMessage(error.response?.data?.message || "Unable to load skill matches.");
        if (error.response?.status === 401) {
          navigate("/login", { replace: true });
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  if (loading) {
    return <p className="loading-state" role="status">Finding your skill partners...</p>;
  }

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">GOOD THINGS ARE SHARED</p>
          <h1>Find your people</h1>
          <p className="page-subtitle">These learners and teachers have skills that complement yours.</p>
        </div>
        <span className="title-illustration title-illustration--match" aria-hidden="true">↔</span>
      </div>

      {message && <p className="inline-message" role="status">{message}</p>}
      {!message && matches.length === 0 && (
        <section className="empty-card">
          <span className="empty-card-icon" aria-hidden="true">✳</span>
          <h2>Your next skill swap is out there.</h2>
          <p>No mutual matches yet. Add more skills to your profile so we can find your people.</p>
          <Link className="primary-button" to="/skills">Update my skills <span aria-hidden="true">→</span></Link>
        </section>
      )}

      <section className="matches-grid">
        {matches.map((user) => (
          <article className="match-card" key={user._id}>
            <div className="match-card-top">
              <span className="avatar-circle">{user.name?.charAt(0)?.toUpperCase() || "S"}</span>
              <span className="match-label"><span className="online-dot" /> Mutual match</span>
            </div>
            <h2>{user.name}</h2>
            <p className="match-email">{user.email}</p>
            <button className="match-request-button" onClick={() => sendRequest(user)}>
              <span>Send exchange request</span>
              <span className="match-request-arrow" aria-hidden="true">→</span>
            </button>
            <div className="match-skills-row">
              <div>
                <p className="eyebrow">CAN TEACH</p>
                <ul className="skill-tags">{(user.skillsToTeach || []).map((skill, index) => <li key={skill + "-" + index}><span>{skill}</span></li>)}</ul>
              </div>
              <span className="match-exchange" aria-hidden="true">↔</span>
              <div>
                <p className="eyebrow">WANTS TO LEARN</p>
                <ul className="skill-tags">{(user.skillsToLearn || []).map((skill, index) => <li key={skill + "-" + index}><span>{skill}</span></li>)}</ul>
              </div>
            </div>
            <p className="match-contact">Available swaps: {(user.exchangeOptions || []).map((option) => option.offeredSkill + " for " + option.requestedSkill).join(", ")}</p>
            <a className="match-contact" href={"mailto:" + user.email}>Start a conversation <span aria-hidden="true">↗</span></a>
          </article>
        ))}
      </section>

      <p className="back-link"><Link to="/dashboard">← Back to dashboard</Link></p>
    </div>
  );
}

export default Matches;
