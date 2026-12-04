import React from "react";
import { Helmet } from "react-helmet-async";
import Header1 from "../components/Header1";
import Footer from "../components/Footer";
import PredictablePipeline from "../components/PredictablePipeline";
import BuyerJourney from "../components/BuyerJourney";
import BuyerReadinessCarousel from "../components/BuyerReadinessCarousel";
import { CalendarDays, DollarSign, Target } from "lucide-react";
import "./PredictablePipelinePage.css";

const guideTakeaways = [
  { title: "Identify Where Future Revenue Will Come From", text: "Discover how technology adoption trends and purchase patterns can reveal emerging demand, helping your team uncover revenue opportunities beyond the existing pipeline.", Icon: DollarSign },
  { title: "Turn Renewal Windows into Revenue Opportunities", text: "Learn how to identify upcoming contract renewals early, engage before competitors, uncover expansion opportunities, and strengthen pipeline coverage.", Icon: CalendarDays },
  { title: "Focus GTM Resources on the Right Opportunities", text: "Move beyond broad account lists. Use buying signals and timing to help sales and marketing prioritize accounts with stronger revenue potential and focus resources where they can have the greatest impact.", Icon: Target },
];

export default function PredictablePipelinePage() {
  return (
    <div className="ppd-predictable-page">
      <Helmet>
        <title>Predictable Pipeline with Renewal Intelligence | ProPlus Data</title>
        <meta name="description" content="Explore how ProPlus Data connects account intelligence and renewal signals to help teams build a more predictable pipeline." />
        <link rel="canonical" href="https://proplusdata.co/predictable-pipeline" />
      </Helmet>
      <Header1 />
      <main>
        <PredictablePipeline />
        <BuyerJourney />
        <BuyerReadinessCarousel />
        <section className="ppd-guide-discover" aria-labelledby="ppd-guide-discover-title">
          <div className="ppd-guide-discover__inner">
            <header className="ppd-guide-discover__heading">
              <h2 id="ppd-guide-discover-title">How It <em>Works?</em></h2>
            </header>
            <div className="ppd-guide-discover__cards">
              {guideTakeaways.map(({ title, text, Icon }, index) => (
                <article className="ppd-guide-discover__card" key={title}>
                  <span className={`ppd-guide-discover__icon${index === 1 ? " is-featured" : ""}`}><Icon size={23} strokeWidth={2} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <i aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
