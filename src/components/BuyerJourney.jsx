import React, { useEffect, useRef, useState } from "react";
import { Handshake, Layers3, ListChecks, Search, Target, UsersRound } from "lucide-react";
import "./BuyerJourney.css";

const stats = [
  { value: 60, text: <>of the buying journey happens <strong>before</strong> seller contact</> },
  { value: 82, text: <>of buyers choose the vendor they favored before contacting sales</> },
  { value: 96, text: <>of buyers stay informed about vendors between purchase cycles</> },
];

const stages = [
  { title: "Need Emerges", text: "A business goal or technology gap creates a need.", Icon: Target },
  { title: "Research", text: "Teams explore options, solutions, and technologies.", Icon: Search },
  { title: "Evaluate", text: "Requirements are defined and options are compared.", Icon: Layers3 },
  { title: "Align", text: "Key stakeholders get involved and build consensus.", Icon: UsersRound },
  { title: "Shortlist", text: "Vendors are narrowed down and the business case takes shape.", Icon: ListChecks },
  { title: "Engage & Buy", text: "The opportunity becomes visible through an RFP, inquiry, or direct outreach.", Icon: Handshake, visible: true },
];

export default function BuyerJourney() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.14 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={`ppd-buyer-journey${isVisible ? " is-visible" : ""}`} aria-labelledby="ppd-buyer-journey-title">
      <div className="ppd-buyer-journey__inner">
        <div className="ppd-buyer-journey__top">
          <header className="ppd-buyer-journey__intro">
            <span className="ppd-buyer-journey__eyebrow"><i aria-hidden="true" /> THE BUYER JOURNEY</span>
            <h2 id="ppd-buyer-journey-title">A Technology Purchase Begins Well Before It Becomes Visible</h2>
            <p>It doesn’t start with a demo request. It builds inside the account through research, evaluation, and internal alignment.</p>
          </header>
          <div className="ppd-buyer-journey__stats" aria-label="Buyer journey insights">
            {stats.map(({ value, text }, index) => (
              <div className="ppd-buyer-journey__stat" key={value}>
                <strong aria-label={`${value}%`}><CountUp value={value} active={isVisible} delay={index * 100} />%</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="ppd-buyer-journey__phases" aria-hidden="true">
          <div className="ppd-buyer-journey__phase ppd-buyer-journey__phase--hidden"><span>Inside the Account <small>(Often Not Visible to GTM Teams)</small></span></div>
          <div className="ppd-buyer-journey__phase ppd-buyer-journey__phase--visible"><span>Becomes Visible</span></div>
        </div>

        <ol className="ppd-buyer-journey__stages">
          {stages.map(({ title, text, Icon, visible }, index) => (
            <li className={`ppd-buyer-journey__stage${visible ? " is-visible" : ""}`} key={title} style={{ "--stage-index": index }}>
              <span className="ppd-buyer-journey__stage-icon"><Icon size={30} strokeWidth={1.8} aria-hidden="true" /></span>
              <span className="ppd-buyer-journey__stage-number">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>

      </div>
    </section>
  );
}

function CountUp({ value, active, delay }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return undefined;
    }
    const duration = 700;
    let frame;
    const timeout = window.setTimeout(() => {
      let startTime;
      const animate = (timestamp) => {
        if (startTime === undefined) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        setCount(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = window.requestAnimationFrame(animate);
      };
      frame = window.requestAnimationFrame(animate);
    }, delay);
    return () => {
      window.clearTimeout(timeout);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [active, delay, value]);

  return <>{count}</>;
}
