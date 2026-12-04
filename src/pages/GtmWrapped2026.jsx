import React, { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, Check, Clipboard, Download, RotateCcw, Star } from "lucide-react";
import "./GtmWrapped2026.css";

const categories = [
  { name: "Targeting & Data Intelligence", questions: [
    "How accurately did you identify accounts that fit your ideal customer profile?",
    "How confident were you in the quality and freshness of your B2B data?",
    "Did you know which technologies your target accounts were using?",
    "How effectively did you identify changes in your prospects' technology environments?",
    "How often did your team use account intelligence instead of assumptions to prioritize prospects?",
  ] },
  { name: "Buying Signals & Intent", questions: [
    "How effectively did you identify buying signals before prospects entered your pipeline?",
    "Did your team distinguish genuine buying interest from general content engagement?",
    "How well did you identify accounts actively researching solutions in your category?",
    "How effectively did you connect intent signals with actual account-level opportunities?",
    "How often did your sales team engage prospects at the right moment?",
  ] },
  { name: "Renewal Intelligence & Timing", questions: [
    "Did you know when your target accounts' technology contracts were approaching renewal?",
    "How early did your team identify upcoming renewal opportunities?",
    "How effectively did you identify competitor replacement opportunities?",
    "Did your team use contract timelines to prioritize sales conversations?",
  ] },
  { name: "Buying Group Intelligence", questions: [
    "How well did you understand the people involved in your prospects' buying decisions?",
    "Did you identify decision-makers beyond your primary point of contact?",
    "How effectively did you map different buying roles within target accounts?",
    "How well did your outreach reflect the priorities of different stakeholders?",
  ] },
  { name: "Sales & Marketing Alignment", questions: [
    "How aligned were Sales and Marketing on target account priorities?",
    "How effectively did your teams convert marketing insights into sales conversations?",
    "How well did your teams coordinate account-based engagement?",
    "How effectively did you measure the contribution of data and intelligence to pipeline development?",
  ] },
  { name: "AI, GTM Strategy & Execution", questions: [
    "How effectively did your team use AI to improve GTM decisions?",
    "How well did you identify potential next-technology purchase opportunities?",
    "How confident were you in identifying emerging revenue opportunities before competitors?",
    "How prepared is your GTM strategy to turn market intelligence into revenue opportunities in 2027?",
  ] },
];

const flatQuestions = categories.flatMap((category, categoryIndex) => category.questions.map((text, questionIndex) => ({
  text, category: category.name, categoryIndex, questionIndex,
})));
const ratingNames = ["Needs serious improvement", "Below expectations", "Average", "Strong performance", "Excellent"];
const bands = [
  { min: 118, title: "THE INTELLIGENCE-LED GTM" },
  { min: 105, title: "THE STRATEGIC GTM" },
  { min: 79, title: "THE DATA-INFORMED GTM" },
  { min: 53, title: "THE DEVELOPING GTM" },
  { min: 26, title: "THE REACTIVE GTM" },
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
  const total = useMemo(() => Object.values(answers).reduce((sum, value) => sum + (Number(value) || 0), 0), [answers]);
  const answered = Object.keys(answers).filter((key) => Number(answers[key]) > 0).length;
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
  const restart = () => {
    setAnswers({}); localStorage.removeItem(storageKey); setEmail(""); setEmailExpanded(false); setEmailError(""); setIndex(0); setScreen("intro"); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 2400); };
  const copySummary = async () => {
    const summary = `I just rated my 2026 GTM performance.\nMy GTM personality: ${scoreTitle}\nMy score: ${total}/130.\nHow did your GTM perform in 2026? Take the assessment: ${window.location.href}`;
    try { await navigator.clipboard.writeText(summary); notify("Summary copied to clipboard"); } catch { notify("Clipboard access is unavailable in this browser"); }
  };
  const downloadCard = () => {
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630); gradient.addColorStop(0, "#090b1d"); gradient.addColorStop(1, "#27135d");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#b6ff5c"; ctx.font = "700 24px Arial"; ctx.fillText("PROPLUS DATA  /  2026 GTM REPORT CARD", 76, 88);
    ctx.fillStyle = "#ffffff"; ctx.font = "700 88px Arial"; ctx.fillText(`${total}`, 72, 254);
    ctx.fillStyle = "#aaa8c7"; ctx.font = "500 32px Arial"; ctx.fillText("/ 130 POINTS", 300, 250);
    ctx.fillStyle = "#b6ff5c"; ctx.font = "700 38px Arial"; ctx.fillText(scoreTitle, 76, 340);
    ctx.fillStyle = "#e0deef"; ctx.font = "500 25px Arial"; ctx.fillText(`${Math.round((total / 130) * 100)}% score  ·  ${best.name} is your strongest dimension`, 76, 404);
    ctx.fillStyle = "#aaa8c7"; ctx.font = "500 20px Arial"; ctx.fillText("2026 gave you the data. Did you make the right GTM decisions?", 76, 548);
    const link = document.createElement("a"); link.download = "2026-gtm-report-card.png"; link.href = canvas.toDataURL("image/png"); link.click();
  };

  return (
    <div className="wrapped-site">
      <Helmet><title>2026 GTM Report Card | ProPlus Data</title><meta name="description" content="26 questions. 6 GTM dimensions. One reality check. Rate your GTM year and get your 2026 report card." /></Helmet>
      <header className="wrapped-header"><a href="https://proplusdata.co/" aria-label="ProPlus Data home"><img src="/assets/images/white-logo.png" alt="ProPlus Data" /></a></header>

      {screen === "intro" && <main className="wrapped-intro wrapped-shell">
        <div className="wrapped-orbit wrapped-orbit-one"/><div className="wrapped-orbit wrapped-orbit-two"/>
        <div className="wrapped-intro-copy"><p className="wrapped-eyebrow"><i/> 2026 GTM REPORT CARD</p>
          <h1>HOW DID YOUR<br/><em>GTM</em> PERFORM<br/>IN <span>2026?</span></h1>
          <p className="wrapped-deck">Time for an honest review.</p>
          <p className="wrapped-body"><span className="wrapped-stat-number">26</span> questions. <span className="wrapped-stat-number">6</span> GTM dimensions. <span className="wrapped-stat-number">1</span> reality check.<br/>Find out what worked, what held you back, and what needs to change to build a more predictable pipeline in 2027.</p>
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
        <div className="wrapped-quiz-top"><button className="wrapped-quiet" onClick={() => setScreen("intro")}><ArrowLeft size={16}/> EXIT REVIEW</button><span>{String(index + 1).padStart(2, "0")} <i>/</i> 26</span></div>
        <div className="wrapped-progress"><span style={{ width: `${((index + 1) / 26) * 100}%` }}/></div>
        <div className="wrapped-question-layout"><div className="wrapped-question-aside"><span className="wrapped-eyebrow"><i/> DIMENSION {String(question.categoryIndex + 1).padStart(2, "0")}</span><h2>{question.category}</h2><p>Take a moment. Answer for the year that was, not the year you hoped for.</p><div className="wrapped-step-count">{String(index + 1).padStart(2, "0")}<span> / 26</span></div></div>
          <div className="wrapped-question-main"><p className="wrapped-overline">YOUR GTM, UNDER THE LENS</p><h1>{question.text}</h1><p className="wrapped-rating-label">{answers[question.text] ? ratingNames[answers[question.text] - 1] : "SELECT A RATING"}</p>
            <div className="wrapped-stars" role="group" aria-label="Rate from one to five stars">{[1,2,3,4,5].map((rating) => <button key={rating} disabled={saving} className={Number(answers[question.text]) >= rating ? "is-active" : ""} aria-label={`${rating} stars: ${ratingNames[rating - 1]}`} aria-pressed={Number(answers[question.text]) === rating} onClick={() => rateAndAdvance(rating)}><Star fill="currentColor" strokeWidth={1.5}/></button>)}</div>
            {saving && <p className="wrapped-save-status" role="status">SAVING YOUR REVIEW…</p>}
            <div className="wrapped-rating-ends"><span>NEEDS WORK</span><span>EXCELLENT</span></div>
          </div></div>
        <div className="wrapped-quiz-foot"><span>2026 GTM REPORT CARD</span><span>{answered} OF 26 ANSWERED</span></div>
      </main>}

      {screen === "results" && <main className="wrapped-results wrapped-shell">
        <section className="wrapped-result-hero"><p className="wrapped-eyebrow"><i/> YOUR 2026 GTM PERSONALITY</p><h1>{scoreTitle}</h1><div className="wrapped-score"><strong>{total}</strong><span>/ 130<br/>POINTS</span><b>{Math.round((total / 130) * 100)}%</b></div><p className="wrapped-result-summary">{total >= 105 ? "You turned market intelligence into a real strategic advantage. Carry that clarity into 2027." : total >= 79 ? `You have a foundation of data-informed GTM decisions. Your clearest opening is ${lowest.name.toLowerCase()}.` : "Your answers point to room for a more consistent, intelligence-led GTM motion. Start with one dimension and build momentum."}</p></section>
        <section className="wrapped-results-grid"><div className="wrapped-dimensions"><div className="wrapped-section-kicker">SIX DIMENSIONS, ONE CLEARER PICTURE</div>{categoryScores.map((item, i) => <div className="wrapped-dimension" key={item.name}><div className="wrapped-dimension-label"><span>{String(i + 1).padStart(2, "0")} &nbsp; {item.name}</span><b>{item.score}<small>/{item.max}</small></b></div><div className="wrapped-bar"><i style={{ width: `${item.max ? (item.score / item.max) * 100 : 0}%` }}/></div></div>)}<p className="wrapped-benchmark-note">Campaign-defined assessment bands. Not industry benchmarks.</p></div>
          <div className="wrapped-insights"><div className="wrapped-insight"><span>YOUR EDGE</span><h3>{best.name}</h3><p>{best.average >= 4 ? "This is a consistent strength. Make it a repeatable part of how you prioritize and activate accounts." : "This is where your approach is most established. Find ways to share that practice across the rest of your GTM motion."}</p></div><div className="wrapped-insight wrapped-insight-orange"><span>YOUR NEXT MOVE</span><h3>{lowest.name}</h3><p>{lowest.average < 3 ? "This is the clearest area to strengthen. Set one measurable 2027 improvement and give the team a reliable signal to act on." : "Keep building consistency here. Earlier signals and clearer ownership can help turn this into a stronger motion."}</p></div></div></section>
        <section className="wrapped-outlook"><div><p className="wrapped-eyebrow"><i/> YOUR 2027 OUTLOOK</p><h2>YOUR 2026 GTM STORY<br/>ENDS HERE.<br/><em>YOUR NEXT MOVE STARTS NOW.</em></h2><p>Don't just build a bigger pipeline. Build a better-timed one.</p><div className="wrapped-capabilities"><span>TECHNOGRAPHICS</span><span>RENEWAL INTELLIGENCE</span><span>PRODUCT-LEVEL INTENT</span><span>BUYING GROUP INTELLIGENCE</span><span>NEXT TECH PURCHASE®</span></div><a className="wrapped-button wrapped-link-button" href="/contact-us" target="_blank" rel="noreferrer">TRY NEXORA FOR FREE <ArrowRight size={17}/></a></div><div className="wrapped-outlook-orb" aria-hidden="true"><b>N</b><span>NEXORA®<br/>GTM AI PLATFORM</span></div></section>
        <section className="wrapped-share"><div><span className="wrapped-section-kicker">TAKE YOUR REPORT CARD WITH YOU</span><p>Share the year you had. Start a better conversation about the year ahead.</p></div><div className="wrapped-share-actions"><button onClick={downloadCard}><Download size={16}/> DOWNLOAD CARD</button><button onClick={copySummary}><Clipboard size={16}/> COPY SUMMARY</button><button onClick={restart}><RotateCcw size={16}/> RETAKE</button></div></section>
      </main>}

      {notice && <div className="wrapped-toast" role="status"><Check size={16}/>{notice}</div>}
    </div>
  );
}
