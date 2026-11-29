
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Skill.css";

function Skills() {
  const navigate = useNavigate();
  const [skillsToTeach, setSkillsToTeach] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);

  const [teachInput, setTeachInput] = useState("");
  const [learnInput, setLearnInput] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing skills from MongoDB
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const token = await firebaseUser.getIdToken();

        const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const response = await axios.get(
          `${apiBaseUrl.replace(/\/$/, "")}/api/users/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setSkillsToTeach(response.data.user.skillsToTeach || []);
        setSkillsToLearn(response.data.user.skillsToLearn || []);
      } catch (error) {
        console.error("Error loading skills:", error);
        setMessage(error.response?.data?.message || "Could not load your skills.");
        if (error.response?.status === 401) {
          navigate("/login", { replace: true });
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // Add a skill to teach
  const addTeachSkill = () => {
    const skill = teachInput.trim();

    if (!skill) return;

    if (skillsToTeach.some(item => item.toLowerCase() === skill.toLowerCase())) {
      setMessage("This skill is already in your teaching list.");
      return;
    }

    setSkillsToTeach((currentSkills) => [...currentSkills, skill]);
    setTeachInput("");
    setMessage("");
  };

  // Add a skill to learn
  const addLearnSkill = () => {
    const skill = learnInput.trim();

    if (!skill) return;

    if (skillsToLearn.some(item => item.toLowerCase() === skill.toLowerCase())) {
      setMessage("This skill is already in your learning list.");
      return;
    }

    setSkillsToLearn((currentSkills) => [...currentSkills, skill]);
    setLearnInput("");
    setMessage("");
  };

  // Save skills to MongoDB
  const saveSkills = async () => {
    setSaving(true);
    setMessage("");
    try {
      const firebaseUser = auth.currentUser;

      if (!firebaseUser) {
        setMessage("Please log in first.");
        return;
      }

      const token = await firebaseUser.getIdToken();

      const apiBaseUrl = import.meta.env.VITE_API_URL || "https://skill-swap-7l0l.onrender.com";
      const response = await axios.put(
        `${apiBaseUrl.replace(/\/$/, "")}/api/skills`,
        {
          skillsToTeach,
          skillsToLearn,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(response.data.message);
    } catch (error) {
      console.error("Error saving skills:", error);
      setMessage(error.response?.data?.message || "Failed to save skills.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="loading-state" role="status">Loading your skills...</p>;

  return (
    <div className="page-content skills-page">
      <div className="page-title-row">
        <div><p className="eyebrow">YOUR PROFILE</p><h1>My skills</h1><p className="page-subtitle">A good match starts with what you know and what you’re curious about.</p></div>
        <span className="title-illustration" aria-hidden="true">✳</span>
      </div>
      <div className="skill-editor-grid">
        <section className="skill-editor-card">
          <div className="editor-heading"><span className="editor-icon editor-icon--teach">↗</span><div><p className="eyebrow">GIVE AN HOUR</p><h2>I can teach</h2></div></div>
          <p className="editor-description">What are you comfortable sharing with someone else?</p>
          <div className="skill-entry"><input aria-label="Skill you can teach" type="text" placeholder="e.g. Guitar, Excel, baking" value={teachInput} onChange={(e) => setTeachInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTeachSkill())} /><button className="small-button" onClick={addTeachSkill}>Add</button></div>
          <ul className="skill-tags">{skillsToTeach.map((skill, index) => <li key={`${skill}-${index}`}><span>{skill}</span><button aria-label={`Remove ${skill}`} onClick={() => setSkillsToTeach((current) => current.filter((_, i) => i !== index))}>×</button></li>)}</ul>
          {skillsToTeach.length === 0 && <p className="empty-hint">Your teaching skills will appear here.</p>}
        </section>
        <section className="skill-editor-card">
          <div className="editor-heading"><span className="editor-icon editor-icon--learn">↓</span><div><p className="eyebrow">GET AN HOUR</p><h2>I want to learn</h2></div></div>
          <p className="editor-description">What would you love to learn from another person?</p>
          <div className="skill-entry"><input aria-label="Skill you want to learn" type="text" placeholder="e.g. Photography, Spanish" value={learnInput} onChange={(e) => setLearnInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLearnSkill())} /><button className="small-button" onClick={addLearnSkill}>Add</button></div>
          <ul className="skill-tags">{skillsToLearn.map((skill, index) => <li key={`${skill}-${index}`}><span>{skill}</span><button aria-label={`Remove ${skill}`} onClick={() => setSkillsToLearn((current) => current.filter((_, i) => i !== index))}>×</button></li>)}</ul>
          {skillsToLearn.length === 0 && <p className="empty-hint">Your learning wishlist will appear here.</p>}
        </section>
      </div>
      <div className="save-row"><p role="status" className="status-message">{message}</p><button className="primary-button" onClick={saveSkills} disabled={saving}>{saving ? "Saving your skills…" : "Save my skills"}<span aria-hidden="true">→</span></button></div>
    </div>
  );
}

export default Skills;
