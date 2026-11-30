
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../config/firebase";
import "./Signup.css";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Step 1: Create Firebase account
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // Step 2: Update Firebase user's name
      await updateProfile(userCredential.user, {
        displayName: name,
      });

      // Step 3: Get Firebase ID token
      const token = await userCredential.user.getIdToken();

      // Step 4: Send profile details to Express backend
      const apiBaseUrl =
        import.meta.env.VITE_API_URL || "";

      await axios.post(
        `${apiBaseUrl.replace(/\/$/, "")}/api/users/profile`,
        {
          name: name,
          whatsappNumber: whatsappNumber,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Firebase signs the new user in, so continue to the dashboard.
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Signup error:", error);

      setError(
        error.response?.data?.message ||
          (error.code === "auth/network-request-failed"
            ? "Could not reach Firebase Authentication. Check your internet connection, VPN, or firewall, then try again."
            : "") ||
          error.message ||
          "We couldn't create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-page" id="top">
      <a className="signup-skip" href="#signup-form">
        Skip to signup form
      </a>

      <div className="signup-shell">
        <section className="signup-intro" aria-labelledby="signup-title">
          <a className="signup-wordmark" href="/" aria-label="Skill Swap home">
            <span className="signup-mark" aria-hidden="true">S</span>
            <span>
              skill<span className="signup-slash">/</span>swap
            </span>
          </a>

          <div className="signup-message">
            <p className="signup-eyebrow">
              Skill sharing, hour for hour
            </p>

            <h1 id="signup-title">
              Skill exchange,
              <br />
              <span>hour for hour.</span>
            </h1>

            <p className="signup-lead">
              Share something you know and learn something new.
              One hour of your skill for one hour of someone else's.
            </p>
          </div>

          <div className="swap-board" role="group" aria-label="Skill exchange example">
            <div className="swap-board-head">
              <span>One hour each</span>
              <span className="swap-board-dot" aria-hidden="true" />
            </div>

            <div className="swap-row">
              <div className="swap-skill">
                <span className="swap-icon swap-icon--music" aria-hidden="true">
                  &#9835;
                </span>
                <span>
                  <strong>Guitar</strong>
                  <small>Share a skill</small>
                </span>
              </div>

              <span className="swap-arrow" aria-hidden="true">
                &#8596;
              </span>

              <div className="swap-skill swap-skill--right">
                <span>
                  <strong>Python</strong>
                  <small>Learn a skill</small>
                </span>

                <span className="swap-icon swap-icon--code" aria-hidden="true">
                  { }
                </span>
              </div>
            </div>

            <div className="swap-board-foot">
              <span className="swap-board-foot-mark" aria-hidden="true">
                &harr;
              </span>
              <span>Knowledge goes both ways</span>
            </div>
          </div>

          <p className="signup-note">
            <span aria-hidden="true">&#10039;</span>
            No money changes hands. Just time and know-how.
          </p>
        </section>

        <section className="signup-panel" aria-labelledby="form-title">
          <div className="signup-panel-inner">
            <div className="signup-panel-heading">
              <p className="signup-eyebrow">
                Four details to get started
              </p>

              <h2 id="form-title">Create your account</h2>

              <p>Add your details to join Skill Swap.</p>
            </div>

            <form
              className="signup-form"
              id="signup-form"
              onSubmit={handleSignup}
            >
              {/* Name */}
              <div className="signup-field">
                <label htmlFor="signup-name">Your name</label>

                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              {/* Email */}
              <div className="signup-field">
                <label htmlFor="signup-email">Email address</label>

                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              {/* WhatsApp Number */}
              <div className="signup-field">
                <label htmlFor="signup-whatsapp">
                  WhatsApp number
                </label>

                <input
                  id="signup-whatsapp"
                  name="whatsappNumber"
                  type="tel"
                  autoComplete="tel"
                  placeholder="919876543210"
                  value={whatsappNumber}
                  onChange={(event) =>
                    setWhatsappNumber(event.target.value)
                  }
                  pattern="[0-9]{10,15}"
                  title="Enter your country code followed by your phone number"
                  required
                />

                <span className="signup-hint">
                  Include your country code. Example: 919876543210
                </span>
              </div>

              {/* Password */}
              <div className="signup-field">
                <label htmlFor="signup-password">Password</label>

                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <span className="signup-hint">
                  Use at least 6 characters.
                </span>
              </div>

              {error && (
                <p
                  className="signup-feedback signup-feedback--error"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  className="signup-feedback signup-feedback--success"
                  role="status"
                >
                  {success}
                </p>
              )}

              <button
                className="signup-submit"
                type="submit"
                disabled={loading}
              >
                <span>
                  {loading ? "Creating account..." : "Start swapping"}
                </span>

                <span className="signup-submit-arrow" aria-hidden="true">
                  &#8594;
                </span>
              </button>
            </form>

            <p className="signup-hint signup-auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Signup;

