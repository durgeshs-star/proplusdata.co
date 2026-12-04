import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./BuyerReadinessCarousel.css";

const buyerInsights = [
  {
    title: "You're showing up a little late.",
    text: "Your buyer has done the research, compared a few options, and maybe already has a favorite. And you're just getting started.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=85",
    alt: "Colleagues discussing research around a meeting table",
    label: "THE BUYER IS ALREADY RESEARCHING",
  },
  {
    title: "Your target list has potential. Not timing.",
    text: "You know who could buy. But who's actually getting ready to? That's the million-dollar question.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85",
    alt: "Analytics dashboard showing business activity and trends",
    label: "POTENTIAL MEETS TIMING",
  },
  {
    title: "One signal rarely tells the whole story.",
    text: "A tech change here. A renewal there. A new stakeholder joining the mix. Connect the dots, and things get interesting.",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85",
    alt: "Business team connecting ideas during a collaborative discussion",
    label: "CONNECT THE ACCOUNT SIGNALS",
  },
  {
    title: "Your timing shouldn't depend on luck.",
    text: "You don't want to reach an account just because it finally filled out a form. There's often a better moment to start the conversation.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=85",
    alt: "Sales and marketing colleagues planning when to engage accounts",
    label: "FIND A BETTER MOMENT",
  },
  {
    title: "Pipeline shouldn't keep you guessing.",
    text: "When opportunities show up late, planning gets tricky. A little earlier visibility can make a big difference.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85",
    alt: "Business performance dashboard with early opportunity indicators",
    label: "SEE WHAT MAY COME NEXT",
  },
  {
    title: "Your buyers are already moving.",
    text: "The trick is to spot the movement before everyone else does.",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85",
    alt: "Team collaborating and sharing ideas around a table",
    label: "THE TAKEAWAY",
  },
];

export default function BuyerReadinessCarousel() {
  const touchStartX = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeInsight = buyerInsights[activeIndex];

  const goTo = (index) => setActiveIndex((index + buyerInsights.length) % buyerInsights.length);
  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") goTo(activeIndex + 1);
    if (event.key === "ArrowLeft") goTo(activeIndex - 1);
  };
  const handleTouchStart = (event) => { touchStartX.current = event.touches[0]?.clientX ?? null; };
  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) > 45) goTo(activeIndex + (distance < 0 ? 1 : -1));
  };

  return (
    <section
      className="ppd-buyer-readiness"
      aria-labelledby="ppd-buyer-readiness-title"
    >
      <div className="ppd-buyer-readiness__inner">
        <header className="ppd-buyer-readiness__heading">
          <h2 id="ppd-buyer-readiness-title"><em className="ppd-buyer-readiness__heading-navy">Your buyers are busy.</em><br /><span>They're doing their homework.</span></h2>
        </header>
        <div className="ppd-buyer-readiness__carousel" role="region" aria-roledescription="carousel" aria-label="What buyer activity means for your GTM team" onKeyDown={handleKeyDown} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <button className="ppd-buyer-readiness__side-card ppd-buyer-readiness__side-card--previous" type="button" onClick={() => goTo(activeIndex - 1)} aria-label={`Show insight ${((activeIndex - 1 + buyerInsights.length) % buyerInsights.length) + 1}`}>
            <img src={buyerInsights[(activeIndex - 1 + buyerInsights.length) % buyerInsights.length].image} alt="" />
            <span>{String(((activeIndex - 1 + buyerInsights.length) % buyerInsights.length) + 1).padStart(2, "0")}</span>
            <ChevronLeft className="ppd-buyer-readiness__side-arrow" aria-hidden="true" />
          </button>
          <div className="ppd-buyer-readiness__visual" key={`visual-${activeIndex}`}>
            <img src={activeInsight.image} alt={activeInsight.alt} loading={activeIndex === 0 ? "eager" : "lazy"} />
            <div className="ppd-buyer-readiness__overlay" key={`overlay-${activeIndex}`} aria-live="polite">
              <div className="ppd-buyer-readiness__copy">
                <span className="ppd-buyer-readiness__number">{String(activeIndex + 1).padStart(2, "0")}</span>
                <span className="ppd-buyer-readiness__label">{activeInsight.label}</span>
                <h3>{activeInsight.title}</h3>
                <p>{activeInsight.text}</p>
              </div>
              <div className="ppd-buyer-readiness__footer">
                <div className="ppd-buyer-readiness__dots" aria-label="Choose an insight">
                  {buyerInsights.map((insight, index) => <button key={insight.title} className={index === activeIndex ? "is-active" : ""} type="button" onClick={() => goTo(index)} aria-label={`Show insight ${index + 1}: ${insight.title}`} aria-current={index === activeIndex ? "step" : undefined} />)}
                </div>
              </div>
            </div>
          </div>
          <button className="ppd-buyer-readiness__side-card ppd-buyer-readiness__side-card--next" type="button" onClick={() => goTo(activeIndex + 1)} aria-label={`Show insight ${((activeIndex + 1) % buyerInsights.length) + 1}`}>
            <img src={buyerInsights[(activeIndex + 1) % buyerInsights.length].image} alt="" />
            <span>{String(((activeIndex + 1) % buyerInsights.length) + 1).padStart(2, "0")}</span>
            <ChevronRight className="ppd-buyer-readiness__side-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
