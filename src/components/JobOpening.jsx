import React, { useEffect, useRef, useState } from "react";
import CareerForm from "./CareerForm";
import "./JobOpening.css";
import "./CareerForm.css";

export default function JobOpening({
  position,
  deliverables = [],
  requirements = [],
  sectionTitle = "Job Description",
  requirementsTitle = "Qualifications",
  jobType = "",
  about = ""
}) {
  // Handle jobType as array or string
  const jobTypes = Array.isArray(jobType) ? jobType : (jobType ? [jobType] : []);
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`ppd-job-opening${isVisible ? " is-visible" : ""}`}
      aria-labelledby="ppd-job-title"
    >
      <div className="ppd-job-container container">
        <div className="ppd-job-content-grid">
          <article className="ppd-job-details">
            <h1 className="ppd-job-title" id="ppd-job-title">
              {position}
            </h1>
            {jobTypes.length > 0 && (
              <div className="ppd-job-types">
                {jobTypes.map((type, index) => (
                  <span key={index} className="ppd-job-type">
                    {type}
                  </span>
                ))}
              </div>
            )}
            {about && (
              <p className="ppd-job-about">
                {about}
              </p>
            )}
            <p className="ppd-job-subtitle">
              Join our team and contribute to building innovative data intelligence solutions that help businesses make smarter decisions.
            </p>

            {deliverables.length > 0 && (
              <div className="ppd-job-section">
                {/* <h2 className="ppd-job-section-title">{sectionTitle}</h2>
                <div className="ppd-job-description">
                  <p>We are looking for a talented individual to join our growing team. In this role, you will work closely with cross-functional teams to deliver high-quality solutions that drive business value.</p>
                </div> */}
                <h2 className="ppd-job-subsection-title">Job Responsibilities</h2>
                <div className="ppd-job-list">
                  {deliverables.map((item, index) => (
                    <div key={index} className="ppd-job-item">
                      <div className="ppd-job-item-icon">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <p className="ppd-job-item-text">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {requirements.length > 0 && (
              <div className="ppd-job-section">
                <h2 className="ppd-job-section-title">{requirementsTitle}</h2>
                <div className="ppd-job-list">
                  {requirements.map((item, index) => (
                    <div key={index} className="ppd-job-item">
                      <div className="ppd-job-item-icon">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <p className="ppd-job-item-text">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>

          <aside className="ppd-job-form-wrapper">
            <CareerForm position={position} />
          </aside>
        </div>
      </div>
    </section>
  );
}
