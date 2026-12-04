import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownToLine, ArrowRight, X } from "lucide-react";
import webinarThumbnail from "../assets/images/thumbnail-img.jpg";
import "./PredictablePipeline.css";

const VIDEO_EMBED = "https://www.youtube.com/embed/84PVJl5o90g?autoplay=1&rel=0&controls=1";
const GUIDE_URL = "https://drive.google.com/uc?export=download&id=1z0mkzWJKggs24Qo0noQHY4lWl8kIV2y5";
const WEB3FORMS_KEY = "9df4c372-c813-4806-97bb-685a8358a058";

const PERSONAL_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "yahoo.fr", "yahoo.in", "yahoo.com.au", "yahoo.co.jp", "yahoo.de", "yahoo.es", "ymail.com", "rocketmail.com",
  "outlook.com", "outlook.co.uk", "outlook.in", "outlook.es", "hotmail.com", "hotmail.co.uk", "hotmail.fr", "hotmail.de", "hotmail.in", "hotmail.es", "live.com", "live.co.uk", "live.in", "live.com.au", "msn.com",
  "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "pm.me", "zoho.com", "zohomail.com", "rediffmail.com", "gmx.com", "gmx.net", "mail.com", "fastmail.com", "tutanota.com", "tuta.com", "yandex.com", "yandex.ru", "hey.com", "mail.ru", "inbox.com", "qq.com", "163.com", "126.com",
]);

function getPersonalEmailWarning(value) {
  const domain = value.trim().toLowerCase().split("@")[1] || "";
  const matchesPersonalProvider = [...PERSONAL_EMAIL_DOMAINS].some((provider) => domain === provider || domain.endsWith(`.${provider}`));
  return matchesPersonalProvider
    ? "Please use your corporate email address. Gmail, Yahoo, and Outlook addresses aren't accepted."
    : "";
}

export default function PredictablePipeline() {
  const [visible, setVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [emailWarning, setEmailWarning] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) setModalOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("ppd-guide-modal-open");
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("ppd-guide-modal-open");
    };
  }, [modalOpen, submitting]);

  const submitGuideRequest = async (event) => {
    event.preventDefault();
    setStatus("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setStatus("Enter a valid work email address.");
      return;
    }
    const personalEmailWarning = getPersonalEmailWarning(normalizedEmail);
    setEmailWarning(personalEmailWarning);
    if (personalEmailWarning) return;
    if (!name.trim()) {
      setStatus("Please enter your name.");
      return;
    }
    if (!role.trim()) {
      setStatus("Please enter your role.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: name.trim(),
          role: role.trim(),
          email: normalizedEmail,
          subject: "Predictable Pipeline Guide Download Request",
          message: `Guide request submitted from ProPlus Data.\nName: ${name.trim()}\nRole: ${role.trim()}\nCorporate email: ${normalizedEmail}`,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "We couldn't submit your request. Please try again.");

      setStatus("Your guide is ready. Your download should start now.");
      const downloadLink = document.createElement("a");
      downloadLink.href = GUIDE_URL;
      downloadLink.target = "_blank";
      downloadLink.rel = "noopener noreferrer";
      downloadLink.click();
      window.setTimeout(() => {
        setModalOpen(false);
        setName("");
        setRole("");
        setEmail("");
        setEmailWarning("");
        setStatus("");
      }, 1400);
    } catch (error) {
      setStatus(error.message || "We couldn't submit your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openGuideModal = () => {
    setStatus("");
    setModalOpen(true);
  };

  return (
    <>
      <section ref={sectionRef} className={`ppd-pipeline${visible ? " is-visible" : ""}`} aria-labelledby="ppd-webinar-title">
        <div className="ppd-webinar__container ppd-webinar__layout">
          <div className="ppd-webinar__copy">
            <header className="ppd-webinar__heading">
              <h2 id="ppd-webinar-title">Predictable Pipeline with <span>Renewal Intelligence</span></h2>
              <p>Discover how the Revenue GTM Framework turns patterns into an early view of where revenue is forming and when to act.</p>
            </header>
            <div className="ppd-webinar__cta-wrap">
              <button className="ppd-webinar__cta" type="button" onClick={openGuideModal}>
                <ArrowDownToLine size={19} aria-hidden="true" /> Download Guide
              </button>
              <Link className="ppd-webinar__cta ppd-webinar__cta--secondary" to="/contact-us">
                Contact Us <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="ppd-webinar__video-wrap">
            {!isPlaying ? (
              <button className="ppd-webinar__thumbnail" type="button" onClick={() => setIsPlaying(true)} aria-label="Play Predictable Pipeline with Renewal Intelligence webinar">
                <img src={webinarThumbnail} alt="Predictable Pipeline with Renewal Intelligence webinar" loading="lazy" />
                <span className="ppd-webinar__scrim" aria-hidden="true" />
                <span className="ppd-webinar__play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
                <span className="ppd-webinar__video-caption"><strong>Click to Watch Webinar</strong><small>Duration: 20 minutes</small></span>
              </button>
            ) : (
              <div className="ppd-webinar__player">
                <iframe src={VIDEO_EMBED} title="Predictable Pipeline with Renewal Intelligence" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              </div>
            )}
          </div>
        </div>
      </section>

      {modalOpen && (
        <div className="ppd-guide-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) setModalOpen(false); }}>
          <section className="ppd-guide-modal__panel" role="dialog" aria-modal="true" aria-labelledby="ppd-guide-modal-title">
            <button className="ppd-guide-modal__close" type="button" onClick={() => setModalOpen(false)} aria-label="Close form" disabled={submitting}><X size={20} /></button>
            <span className="ppd-guide-modal__eyebrow">COMPLIMENTARY GUIDE</span>
            <h2 id="ppd-guide-modal-title">Get the guide</h2>
            <p>Enter your details and we'll send you straight to the download.</p>
            <form onSubmit={submitGuideRequest} noValidate>
              <label htmlFor="ppd-guide-name">Name</label>
              <input id="ppd-guide-name" name="name" type="text" autoComplete="name" value={name} onChange={(event) => { setName(event.target.value); setStatus(""); }} required />
              <label htmlFor="ppd-guide-role">Role</label>
              <input id="ppd-guide-role" name="role" type="text" autoComplete="organization-title" value={role} onChange={(event) => { setRole(event.target.value); setStatus(""); }} required />
              <label htmlFor="ppd-guide-email">Corporate email</label>
              <input id="ppd-guide-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={email} aria-invalid={Boolean(emailWarning)} aria-describedby={emailWarning ? "ppd-guide-email-warning" : undefined} onChange={(event) => { setEmail(event.target.value); setEmailWarning(getPersonalEmailWarning(event.target.value)); setStatus(""); }} required />
              {emailWarning && <small id="ppd-guide-email-warning" className="ppd-guide-modal__email-warning" role="alert">{emailWarning}</small>}
              <button className="ppd-webinar__cta" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit & Download"}</button>
              <p className={`ppd-guide-modal__status${status && !status.startsWith("Your guide") ? " is-error" : ""}`} role="status" aria-live="polite">{status}</p>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
