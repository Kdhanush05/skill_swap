
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";
import axios from "axios";

function AISummarizer() {
  const navigate = useNavigate();
  const pdfInputRef = useRef(null);
  const [text, setText] = useState("");
  const [pdf, setPdf] = useState(null);
  const [summary, setSummary] = useState("");
  const [provider, setProvider] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) navigate("/login", { replace: true });
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSummarize = async (e) => {
    e.preventDefault();

    if (!text.trim() && !pdf) {
      setError("Please enter text or upload a PDF.");
      return;
    }

    if (text.trim() && pdf) {
      setError("Please choose either text or a PDF, not both.");
      return;
    }

    if (text.length > 50000) {
      setError("Text is too long. Maximum 50,000 characters.");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      setError("Please log in first.");
      return;
    }

    if (pdf && pdf.size > 5 * 1024 * 1024) {
      setError("PDF must be 5 MB or smaller.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSummary("");
      setProvider("");

      const token = await user.getIdToken();

      const apiBaseUrl =
        import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";

      const baseUrl = apiBaseUrl.replace(/\/$/, "");

      let response;

      if (pdf) {
        const formData = new FormData();
        formData.append("pdf", pdf);

        response = await axios.post(
          `${baseUrl}/api/ai/summarize-pdf`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        response = await axios.post(
          `${baseUrl}/api/ai/summarize`,
          { text },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      setSummary(response.data.result);
      setProvider(response.data.provider);
    } catch (err) {
      console.error("AI summarization error:", err);

      if (err.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to generate summary. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content tool-page ai-page">
      <header className="page-title-row tool-page-heading">
        <div>
          <p className="eyebrow">LEARN AT YOUR OWN PACE</p>
          <h1>AI learning assistant</h1>
          <p className="page-subtitle">Summarize a PDF or your notes into a clear starting point for your next study session.</p>
        </div>
        <span className="title-illustration ai-illustration" aria-hidden="true">✦</span>
      </header>

      <div className="ai-layout">
        <form className="tool-card ai-form" onSubmit={handleSummarize}>
          <div className="tool-card-heading">
            <span className="tool-card-mark ai-card-mark" aria-hidden="true">✦</span>
            <div>
              <p className="eyebrow">YOUR STUDY NOTES</p>
              <h2>What are you learning?</h2>
            </div>
          </div>

          <div className="ai-upload-panel">
            <label htmlFor="learning-pdf">Upload a PDF</label>
            <input
              ref={pdfInputRef}
              id="learning-pdf"
              type="file"
              accept=".pdf,application/pdf"
              aria-describedby="learning-pdf-help"
              onChange={(event) => {
                setPdf(event.target.files?.[0] || null);
                setText("");
                setSummary("");
                setError("");
              }}
            />
            <span className="field-help" id="learning-pdf-help">PDF files up to 5 MB. Scanned image-only PDFs may not contain readable text.</span>
            {pdf && (
              <span className="ai-selected-file">
                <span aria-hidden="true">▤</span>
                {pdf.name} · {(pdf.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            )}
          </div>

          <div className="ai-or-divider"><span>or paste your notes</span></div>

          <label className="ai-text-label" htmlFor="learning-material">Article, lesson, or notes</label>
          <textarea
            id="learning-material"
            className="ai-textarea"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setPdf(null);
              setSummary("");
              setError("");
              if (pdfInputRef.current) pdfInputRef.current.value = "";
            }}
            placeholder="Paste your learning material here..."
            rows={10}
            maxLength={50000}
          />
          <div className="ai-input-footer">
            <span>{text.length.toLocaleString()} / 50,000 characters</span>
            <span>Keep the key ideas and examples from your source.</span>
          </div>

          {error && <p className="tool-feedback tool-feedback--error" role="alert">{error}</p>}

          <div className="tool-form-actions">
            <span className="form-note">Choose one input method to create a summary.</span>
            <button className="primary-button" type="submit" disabled={loading || (!text.trim() && !pdf)}>
              {loading ? "Making your summary..." : "Summarize material"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
          {loading && <p className="ai-loading-note" role="status">Your study summary is being prepared...</p>}
        </form>

        <aside className="ai-guide-card">
          <span className="ai-guide-spark" aria-hidden="true">✧</span>
          <p className="eyebrow">A HELPFUL FIRST PASS</p>
          <h2>Understand the big ideas</h2>
          <p>Use a summary to review a topic, then return to the source for the details and examples.</p>
          <div className="ai-guide-step"><span>01</span><p>Upload a PDF or paste notes.</p></div>
          <div className="ai-guide-step"><span>02</span><p>Review a simple summary and key points.</p></div>
          <div className="ai-guide-step"><span>03</span><p>Use the practice questions to check your understanding.</p></div>
        </aside>
      </div>

      {summary && (
        <section className="summary-card" aria-live="polite" aria-label="AI summary">
          <div className="summary-card-heading">
            <div>
              <p className="eyebrow">YOUR STUDY COMPANION</p>
              <h2>Here are the key ideas</h2>
            </div>
            {provider && <span className="summary-provider">Generated with {provider}</span>}
          </div>
          <p className="summary-content">{summary}</p>
        </section>
      )}
    </div>
  );
}

export default AISummarizer;
