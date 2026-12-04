import React from "react";
import { Link } from "react-router-dom";

const jobOpenings = [
  {
    id: 1,
    title: "Voice Specialist",
    path: "/careers/voice-specialist"
  },
  {
    id: 2,
    title: "Data Researcher",
    path: "/careers/web-tech-researcher"
  },
  {
    id: 3,
    title: "HR Recruiter",
    path: "/careers/hr-recruiter"
  }
];

export default function CareerSection() {
  return (
    <section id="career-openings" className="ppd-careers-openings" aria-labelledby="career-openings-title">
      <div className="ppd-careers-openings__grid" aria-hidden="true" />
      <div className="ppd-careers-shell">
        <header className="ppd-careers-openings__header">
          <p className="ppd-careers-eyebrow">Careers</p>
          <h2 id="career-openings-title">Career Openings</h2>
        </header>

        <div className="ppd-careers-cards">
          {jobOpenings.map((job) => (
            <article key={job.id} className="ppd-careers-card">
              <span className="ppd-careers-card__number">0{job.id}</span>
              <h3>{job.title}</h3>
              <Link to={job.path} className="ppd-careers-card__link">
                Read More <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
