import React, { useEffect } from "react";

const clients = [
  "8x8.png",
  "Adobe.png",
  "AWS.png",
  "aviso.png",
  "Blancco.png",
  "cisco.png",
  "Commvault.png",
  "crestron.png",
  "Databricks Logo.png",
  "Datarade logo.png",
];

const marqueeClients = [...clients, ...clients];

const Hero1 = () => {
  useEffect(() => {
    if (window.scrollCue) window.scrollCue.init();
  }, []);

  return (
    <>
<section className="ppd-home-hero ppd-home-hero--split">
        <div className="ppd-home-hero__background" aria-hidden="true" />
        <div className="ppd-home-hero__layout">
          <div className="ppd-home-hero__copy">
            <h1 className="ppd-home-hero__title scroll-cue" data-scroll-cue="slide-up">
              <span>Your GTM has enough surprises.</span>
              <span>Your pipeline shouldn’t.</span>
            </h1>
            <p className="scroll-cue" data-scroll-cue="slide-up" data-scroll-cue-delay="100">
              We combine proprietary AI and account intelligence to help your teams identify buying opportunities, prioritize accounts, and build a more predictable pipeline.
            </p>
            <a className="ppd-hero-cta" href="/predictable-pipeline">
              <span className="ppd-hero-cta__label">Let's Build Predictable Pipeline</span>
              <span className="ppd-hero-cta__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M7 17 17 7M7 7h10v10" /></svg>
              </span>
            </a>
            <div className="ppd-home-hero__trust" role="group" aria-label="Customer logos">
              <div className="ppd-home-hero__trust-inner">
                <span>Trusted by teams at</span>
                <div className="hero-logos-marquee">
                  <div className="hero-logos-track">
                    {marqueeClients.map((client, index) => (
                      <div className="hero-logo-item" key={`${client}-${index}`}>
                        <img src={`/assets/images/brand/${client}`} alt={index < clients.length ? client.replace(".png", "") : ""} aria-hidden={index >= clients.length} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="ppd-home-hero__visual" aria-hidden="true">
            <div className="ppd-hero-orbit ppd-hero-orbit--outer"><i /><i /><i /></div>
            <div className="ppd-hero-orbit ppd-hero-orbit--inner"><i /><i /><i /></div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero1;
