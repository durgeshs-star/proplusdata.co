import React, { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, Check, Star } from "lucide-react";
import "./GtmWrapped2026.css";

const categories = [
  { name: "Market Signals & Revenue Opportunities", questions: [
    "How well did your team connect the dots between market signals, buyer activity, and revenue opportunities?",
  ] },
  { name: "Technology Replacement Opportunities", questions: [
    "How effectively did your team identify technology replacement opportunities across target accounts to drive competitive wins?",
  ] },
  { name: "Renewals, New Logos & Retention", questions: [
    "How well did you stay ahead of upcoming renewals, win new logos, and reduce churn without last-minute surprises?",
  ] },
  { name: "Product-Level Buying Signals", questions: [
    "How well did your team spot product-level buying signals before prospects made their intentions obvious?",
  ] },
  { name: "Buying Group Intelligence", questions: [
    "How well did you identify the right decision-makers and influencers within your target accounts?",
  ] },
  { name: "Future Technology Investments", questions: [
    "How well did you identify future technology investments that could create new revenue opportunities?",
  ] },
  { name: "Pipeline Predictability", questions: [
    "How predictable was your pipeline this year? Did you stay in control, or did it keep you guessing?",
  ] },
];

const flatQuestions = categories.flatMap((category, categoryIndex) => category.questions.map((text, questionIndex) => ({
  text, category: category.name, categoryIndex, questionIndex,
})));
const ratingNames = ["Needs serious improvement", "Below expectations", "Average", "Strong performance", "Excellent"];
const bands = [
  { min: 32, title: "THE INTELLIGENCE-LED GTM" },
  { min: 29, title: "THE STRATEGIC GTM" },
  { min: 22, title: "THE DATA-INFORMED GTM" },
  { min: 15, title: "THE DEVELOPING GTM" },
  { min: 7, title: "THE REACTIVE GTM" },
];
const storageKey = "proplus-gtm-wrapped-2026";
const personalEmailDomains = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "yahoo.in", "outlook.com", "hotmail.com", "live.com",
  "msn.com", "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "gmx.net",
  "mail.com", "yandex.com", "yandex.ru", "zoho.com", "fastmail.com", "tuta.com", "tutanota.com", "hey.com",
  "rediffmail.com", "inbox.com", "qq.com", "163.com", "126.com", "naver.com", "daum.net",
]);

function scoreLabel(value) { return bands.find((band) => value >= band.min)?.title || "THE REACTIVE GTM"; }
function isCorporateEmail(value) {
  const email = value.trim().toLowerCase();
  const match = email.match(/^[^\s@]+@([^\s@]+\.[^\s@]+)$/);
  return Boolean(match && !personalEmailDomains.has(match[1]));
}

export default function GtmWrapped2026() {
  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch { return {}; }
  });
  const [screen, setScreen] = useState("intro");
  const [email, setEmail] = useState("");
  const [emailExpanded, setEmailExpanded] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [saving, setSaving] = useState(false);
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState("");
  const advanceTimer = useRef(null);
  const question = flatQuestions[index];

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(answers)); }, [answers]);

  const categoryScores = useMemo(() => categories.map((category) => {
    const values = flatQuestions.filter((item) => item.category === category.name).map((item) => Number(answers[item.text]) || 0);
    const score = values.reduce((sum, value) => sum + value, 0);
    return { name: category.name, score, max: values.length * 5, average: values.length ? score / values.length : 0 };
  }), [answers]);
  const total = useMemo(() => flatQuestions.reduce((sum, item) => sum + (Number(answers[item.text]) || 0), 0), [answers]);
  const answered = flatQuestions.filter((item) => Number(answers[item.text]) > 0).length;
  const best = [...categoryScores].sort((a, b) => b.average - a.average)[0];
  const lowest = [...categoryScores].sort((a, b) => a.average - b.average)[0];
  const scoreTitle = scoreLabel(total);

  const start = (event) => {
    event.preventDefault();
    if (!isCorporateEmail(email)) {
      setEmailError("Enter a valid corporate email address to continue.");
      return;
    }
    setEmailError("");
    setAnswers({});
    localStorage.removeItem(storageKey);
    setIndex(0);
    setScreen("quiz");
  };
  const rateAndAdvance = (rating) => {
    if (saving) return;
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    const completedAnswers = { ...answers, [question.text]: rating };
    setAnswers(completedAnswers);
    advanceTimer.current = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (index === flatQuestions.length - 1) {
        setSaving(true);
        fetch("/api/gtm-review-submit.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, answers: flatQuestions.map((item) => Number(completedAnswers[item.text]) || 0) }),
        }).then(async (response) => {
          const result = await response.json().catch(() => null);
          if (!response.ok) throw new Error(result?.error || "The review service is unavailable. Please try again later or contact ProPlus Data.");
          if (!result?.ok) throw new Error(result?.error || "The review service returned an invalid response. Please try again later.");
          setScreen("results");
        }).catch((error) => {
          setNotice(error.message || "We couldn't save your review. Please try again.");
          window.setTimeout(() => setNotice(""), 5000);
        }).finally(() => setSaving(false));
      } else setIndex((current) => current + 1);
    }, 360);
  };
  return (
    <div className="wrapped-site">
      <Helmet><title>2026 GTM Score Card | ProPlus Data</title><meta name="description" content="7 questions. One reality check. Rate your GTM year and get your 2026 score card." /></Helmet>
      <header className="wrapped-header"><a href="https://proplusdata.co/" aria-label="ProPlus Data home"><img src="/assets/images/white-logo.png" alt="ProPlus Data" /></a></header>

      {screen === "intro" && <main className="wrapped-intro wrapped-shell">
        <div className="wrapped-orbit wrapped-orbit-one"/><div className="wrapped-orbit wrapped-orbit-two"/>
        <div className="wrapped-intro-copy"><p className="wrapped-eyebrow"><i/> 2026 GTM SCORE CARD</p>
          <h1>HOW DID YOUR<br/><em>GTM</em> PERFORM<br/>IN <span>2026?</span></h1>
          <p className="wrapped-deck">Time for an honest review.</p>
          <p className="wrapped-body"><span className="wrapped-stat-number">7</span> questions. <span className="wrapped-stat-number">1</span> reality check.<br/>Find out what worked, what held you back, and what needs to change to build a more predictable pipeline in 2027.</p>
          <div className={`wrapped-start-control${emailExpanded ? " is-expanded" : ""}`}>
            {!emailExpanded ? <button className="wrapped-button" type="button" onClick={() => setEmailExpanded(true)}>RATE YOUR GTM YEAR<ArrowRight size={18}/></button> :
              <form className="wrapped-email-form" onSubmit={start} noValidate>
                <label className="wrapped-sr-only" htmlFor="gtm-corporate-email">Corporate email</label>
                <input id="gtm-corporate-email" type="email" autoComplete="email" inputMode="email" placeholder="Enter your corporate email" value={email} onChange={(event) => { setEmail(event.target.value); setEmailError(""); }} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "gtm-email-error" : undefined} />
                <button className="wrapped-button" type="submit">CONTINUE<ArrowRight size={18}/></button>
              </form>}
            {emailError && <p className="wrapped-email-error" id="gtm-email-error" role="alert">{emailError}</p>}
          </div>
        </div>
        <div className="wrapped-year-art" aria-hidden="true"><span>20</span><strong>26</strong><div className="wrapped-art-label">A YEAR IN<br/>REVENUE MOTION</div><div className="wrapped-art-dot dot-a"/><div className="wrapped-art-dot dot-b"/><div className="wrapped-art-line"/></div>
      </main>}

      {screen === "quiz" && <main className="wrapped-quiz wrapped-shell" key={index}>
        <div className="wrapped-quiz-top"><button className="wrapped-quiet" onClick={() => setScreen("intro")}><ArrowLeft size={16}/> EXIT REVIEW</button><span>{String(index + 1).padStart(2, "0")} <i>/</i> 7</span></div>
        <div className="wrapped-progress"><span style={{ width: `${((index + 1) / 7) * 100}%` }}/></div>
        <div className="wrapped-question-layout"><div className="wrapped-question-aside"><span className="wrapped-eyebrow"><i/> DIMENSION {String(question.categoryIndex + 1).padStart(2, "0")}</span><h2>{question.category}</h2><p>Take a moment. Answer for the year that was, not the year you hoped for.</p><div className="wrapped-step-count">{String(index + 1).padStart(2, "0")}<span> / 26</span></div></div>
          <div className="wrapped-question-main"><p className="wrapped-overline">YOUR GTM, UNDER THE LENS</p><h1>{question.text}</h1><p className="wrapped-rating-label">{answers[question.text] ? ratingNames[answers[question.text] - 1] : "SELECT A RATING"}</p>
            <div className="wrapped-stars" role="group" aria-label="Rate from one to five stars">{[1,2,3,4,5].map((rating) => <button key={rating} disabled={saving} className={Number(answers[question.text]) >= rating ? "is-active" : ""} aria-label={`${rating} stars: ${ratingNames[rating - 1]}`} aria-pressed={Number(answers[question.text]) === rating} onClick={() => rateAndAdvance(rating)}><Star fill="currentColor" strokeWidth={1.5}/></button>)}</div>
            {saving && <p className="wrapped-save-status" role="status">SAVING YOUR REVIEW…</p>}
            <div className="wrapped-rating-ends"><span>NEEDS WORK</span><span>EXCELLENT</span></div>
          </div></div>
        <div className="wrapped-quiz-foot"><span>2026 GTM SCORE CARD</span><span>{answered} OF 7 ANSWERED</span></div>
      </main>}

      {screen === "results" && <main className="wrapped-results wrapped-shell">
        <section className="wrapped-result-hero"><p className="wrapped-eyebrow"><i/> YOUR 2026 GTM PERSONALITY</p><h1>{scoreTitle}</h1><div className="wrapped-score"><strong>{total}</strong><span>/ 35<br/>POINTS</span><b>{Math.round((total / 35) * 100)}%</b></div><p className="wrapped-result-summary">{total >= 29 ? "You turned market intelligence into a real strategic advantage. Carry that clarity into 2027." : total >= 22 ? `You have a foundation of data-informed GTM decisions. Your clearest opening is ${lowest.name.toLowerCase()}.` : "Your answers point to room for a more consistent, intelligence-led GTM motion. Start with one dimension and build momentum."}</p></section>
        <section className="wrapped-results-grid"><div className="wrapped-dimensions"><div className="wrapped-section-kicker">YOUR SCORE, BY CATEGORY</div>{categoryScores.map((item, i) => <div className="wrapped-dimension" key={item.name}><div className="wrapped-dimension-label"><span>{String(i + 1).padStart(2, "0")} &nbsp; {item.name}</span><b>{item.score}<small>/{item.max}</small></b></div><div className="wrapped-bar"><i style={{ width: `${item.max ? (item.score / item.max) * 100 : 0}%` }}/></div></div>)}<p className="wrapped-benchmark-note">Campaign-defined assessment bands. Not industry benchmarks.</p></div>
          <div className="wrapped-insights"><div className="wrapped-insight"><span>YOUR EDGE</span><h3>{best.name}</h3><p>{best.average >= 4 ? "This is a consistent strength. Make it a repeatable part of how you prioritize and activate accounts." : "This is where your approach is most established. Find ways to share that practice across the rest of your GTM motion."}</p></div><div className="wrapped-insight wrapped-insight-orange"><span>YOUR NEXT MOVE</span><h3>{lowest.name}</h3><p>{lowest.average < 3 ? "This is the clearest area to strengthen. Set one measurable 2027 improvement and give the team a reliable signal to act on." : "Keep building consistency here. Earlier signals and clearer ownership can help turn this into a stronger motion."}</p></div></div></section>
        <section className="wrapped-outlook"><div><h2><span>Don't just build a bigger pipeline.</span><br/><em>Build a predictable one</em></h2><p className="wrapped-outlook-tagline">YOUR 2026 GTM STORY ENDS HERE. YOUR NEXT MOVE STARTS NOW.</p><a className="wrapped-button wrapped-link-button" href="/contact-us" target="_blank" rel="noreferrer">TRY NEXORA FOR FREE <ArrowRight size={17}/></a></div><div className="wrapped-outlook-orb"><img src="/assets/images/Nexora%20Logo_White.png" alt="Nexora"/><span>GTM AI PLATFORM</span></div></section>
      </main>}

      {notice && <div className="wrapped-toast" role="status"><Check size={16}/>{notice}</div>}
    </div>
  );
}
