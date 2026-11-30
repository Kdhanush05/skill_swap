
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";
import { Link, useLocation } from "react-router-dom";
import "./Signup.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const location = useLocation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
    const [loading, setLoading] = useState(false);
    const navigate=useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            // Login using Firebase
            const userCredential =
                await signInWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );

            // Get Firebase ID token
            const token = await userCredential.user.getIdToken();

            // Get user profile from backend
            const apiBaseUrl = import.meta.env.VITE_API_URL || "";
            const response = await axios.get(
                `${apiBaseUrl.replace(/\/$/, "")}/api/users/me`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setSuccess(`Welcome back, ${response.data.user.name}!`);
            navigate("/dashboard", { replace: true });
        } catch (error) {
            console.error("Login error:", error);
            setError(
                error.response?.data?.message ||
                (error.code === "auth/network-request-failed"
                    ? "Could not reach Firebase Authentication. Check your internet connection, VPN, or firewall, then try again."
                    : "") ||
                (error.code === "auth/invalid-credential"
                    ? "Email or password is incorrect. Check your details, or create an account if you haven't signed up yet."
                    : "") ||
                error.message ||
                "We couldn't sign you in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="signup-page">
            <section className="signup-shell" aria-labelledby="login-title">
                <div className="signup-intro">
                    <a className="signup-wordmark" href="/" aria-label="Skill Swap home">
                        <span className="signup-mark" aria-hidden="true">S</span>
                        <span>skill<span className="signup-slash">/</span>swap</span>
                    </a>
                    <div className="signup-message">
                        <p className="signup-eyebrow">Good to see you again</p>
                        <h1 id="login-title">Welcome<br /><span>back.</span></h1>
                        <p className="signup-lead">Sign in to continue sharing skills and learning together.</p>
                    </div>
                </div>
                <section className="signup-panel">
                    <div className="signup-panel-inner">
                        <div className="signup-panel-heading">
                            <p className="signup-eyebrow">Your Skill Swap account</p>
                            <h2>Sign in</h2>
                            <p>Enter your email and password to continue.</p>
                        </div>
                        <form className="signup-form" onSubmit={handleLogin}>
                            <div className="signup-field">
                                <label htmlFor="login-email">Email address</label>
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="signup-field">
                                <label htmlFor="login-password">Password</label>
                                <input
                                    id="login-password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            {error && <p className="signup-feedback signup-feedback--error" role="alert">{error}</p>}
                            {success && <p className="signup-feedback signup-feedback--success" role="status">{success}</p>}
                            <button className="signup-submit" type="submit" disabled={loading}>
                                <span>{loading ? "Signing in..." : "Sign in"}</span>
                                <span className="signup-submit-arrow" aria-hidden="true">&#8594;</span>
                            </button>
                        </form>
                        <p className="signup-hint">New to Skill Swap? <Link to="/signup">Create an account</Link></p>
                    </div>
                </section>
            </section>
        </main>
    );
}

export default Login;
