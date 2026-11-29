
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";
import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com").replace(/\/$/, "");

function Resources() {
  const navigate = useNavigate();
  const [skill, setSkill] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [fileType, setFileType] = useState("article");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [resourceError, setResourceError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const token = await user.getIdToken();
        const response = await axios.get(`${apiBaseUrl}/api/resources`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active) setResources(response.data.resources || []);
      } catch (error) {
        console.error("Fetch resources error:", error);
        if (error.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        if (active) {
          setResourceError(error.response?.data?.message || "Unable to load shared resources.");
        }
      } finally {
        if (active) setLoadingResources(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const user = auth.currentUser;

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      setLoading(true);
      setMessage("");
      setMessageIsError(false);
      const token = await user.getIdToken();

      const response = await axios.post(
        `${apiBaseUrl}/api/resources`,
        {
          skill,
          title,
          description,
          resourceUrl,
          fileType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(response.data.message);
      setMessageIsError(false);
      setResources((currentResources) => [
        { ...response.data.resource, ownerName: "You" },
        ...currentResources,
      ].slice(0, 50));

      setSkill("");
      setTitle("");
      setDescription("");
      setResourceUrl("");
      setFileType("article");
    } catch (error) {
      console.error("Add resource error:", error);
      if (error.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setMessageIsError(true);
      setMessage(
        error.response?.data?.message || "Failed to add resource."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content tool-page resource-page">
      <header className="page-title-row tool-page-heading">
        <div>
          <p className="eyebrow">SHARE WHAT YOU FOUND</p>
          <h1>Learning resources</h1>
          <p className="page-subtitle">Share a useful guide, video, or reference and help another member learn.</p>
        </div>
        <span className="title-illustration resource-illustration" aria-hidden="true">↗</span>
      </header>

      <div className="resource-layout">
        <form className="tool-card tool-form resource-form" onSubmit={handleSubmit}>
          <div className="tool-card-heading">
            <span className="tool-card-mark" aria-hidden="true">+</span>
            <div>
              <p className="eyebrow">ADD TO THE COMMUNITY</p>
              <h2>Share a resource</h2>
            </div>
          </div>

          <div className="tool-form-grid">
            <div className="tool-field">
              <label htmlFor="resource-skill">Related skill</label>
              <input
                id="resource-skill"
                value={skill}
                onChange={(event) => setSkill(event.target.value)}
                placeholder="Example: React"
                maxLength={80}
                required
              />
            </div>

            <div className="tool-field">
              <label htmlFor="resource-title">Resource title</label>
              <input
                id="resource-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What will people learn?"
                maxLength={120}
                required
              />
            </div>

            <div className="tool-field tool-field--wide">
              <label htmlFor="resource-description">Description <span>Optional</span></label>
              <textarea
                id="resource-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Share a little context about why this is useful."
                rows={4}
                maxLength={1200}
              />
            </div>

            <div className="tool-field tool-field--wide">
              <label htmlFor="resource-link">Resource link</label>
              <input
                id="resource-link"
                type="url"
                value={resourceUrl}
                onChange={(event) => setResourceUrl(event.target.value)}
                placeholder="https://example.com/learning-resource"
                maxLength={2048}
                aria-describedby="resource-link-help"
                required
              />
              <span className="field-help" id="resource-link-help">Share a public article, video, document, or other learning material.</span>
            </div>

            <div className="tool-field">
              <label htmlFor="resource-type">Resource type</label>
              <select
                id="resource-type"
                value={fileType}
                onChange={(event) => setFileType(event.target.value)}
              >
                <option value="article">Article or website</option>
                <option value="pdf">PDF document</option>
                <option value="video">Video</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {message && (
            <p className={`tool-feedback${messageIsError ? " tool-feedback--error" : ""}`} role={messageIsError ? "alert" : "status"}>
              {message}
            </p>
          )}

          <div className="tool-form-actions">
            <span className="form-note">A good resource can make someone’s next hour easier.</span>
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? "Sharing..." : "Share resource"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>

        <aside className="resource-library" aria-labelledby="resource-library-title">
          <div className="resource-library-heading">
            <div>
              <p className="eyebrow">LEARN FROM THE COMMUNITY</p>
              <h2 id="resource-library-title">Recently shared</h2>
            </div>
            <span className="resource-library-count">{resources.length}</span>
          </div>

          {resourceError && <p className="tool-feedback tool-feedback--error" role="alert">{resourceError}</p>}
          {loadingResources ? (
            <p className="resource-library-empty" role="status">Loading resources...</p>
          ) : resources.length === 0 ? (
            <p className="resource-library-empty">No shared resources yet. Add one to start the collection.</p>
          ) : (
            <div className="resource-list">
              {resources.map((resource) => (
                <article className="resource-item" key={resource._id}>
                  <div className="resource-item-meta">
                    <span className="resource-type-chip">{resource.fileType || "RESOURCE"}</span>
                    <span>{resource.skill}</span>
                  </div>
                  <h3>{resource.title}</h3>
                  {resource.description && <p>{resource.description}</p>}
                  <span className="resource-owner">Shared by {resource.ownerName || "Skill Swap member"}</span>
                  <a href={resource.resourceUrl} target="_blank" rel="noreferrer">
                    Open resource <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Resources;
