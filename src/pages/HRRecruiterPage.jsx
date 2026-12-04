import React from "react";
import { Helmet } from 'react-helmet-async';
import Header1 from '../components/Header1';
import Footer from '../components/Footer';
import JobOpening from '../components/JobOpening';
import '../components/CompanyPages.css';

export default function HRRecruiterPage() {
  const deliverables = [
    "Understand hiring requirements and job specifications from respective department heads.",
    "Source candidates through job portals, LinkedIn, employee referrals and other recruitment channels.",
    "Screen resumes and shortlist candidates based on job requirements.",
    "Conduct initial screening calls to assess candidate suitability, communication skills and experience.",
    "Schedule and coordinate interviews with candidates and internal stakeholders.",
    "Follow up with candidates throughout the recruitment process and maintain regular communication.",
    "Ensure assigned positions are worked on consistently and closed within agreed timelines.",
    "Build and maintain a pipeline of suitable candidates for current and upcoming requirements.",
    "Coordinate offer rollouts, offer acceptance and joining confirmations.",
    "Handle pre-joining formalities, collect required documents and coordinate onboarding.",
    "Maintain updated recruitment trackers, candidate databases and recruitment MIS.",
    "Track sourcing, screening, interviews, selections, offer dropouts and joining status.",
    "Share regular recruitment updates and highlight hiring challenges or delays to the HR Manager.",
    "Ensure recruitment processes and internal HR procedures are followed."
  ];

  const requirements = [
    "Bachelor's degree in HR, Business Administration or a related field.",
    "1–2 years of experience in recruitment or talent acquisition.",
    "Hands-on experience with job portals, LinkedIn sourcing and candidate screening.",
    "Good understanding of end-to-end recruitment processes.",
    "Excellent verbal and written communication skills.",
    "Strong follow-up, coordination and interpersonal skills.",
    "Proficiency in MS Excel, Google Sheets and recruitment trackers.",
    "Ability to manage multiple open positions simultaneously.",
    "Strong organisational skills and attention to detail.",
    "Target-oriented approach with the ability to meet hiring timelines.",
    "Self-motivated, proactive and capable of working independently."
  ];

  return (
    <div className="ppd-company-page ppd-company-page--careers">
      <Helmet>
        <title>HR Recruiter Career | ProPlus Data</title>
        <meta name="description" content="Join ProPlus Data as an HR Recruiter. Manage end-to-end recruitment, source candidates, coordinate interviews, and ensure timely closure of positions. 1-2 years experience required."/>
        <meta name="keywords" content="HR Recruiter job, recruitment careers, talent acquisition, HR jobs, Pune jobs, hiring manager, end-to-end recruitment, LinkedIn recruitment"/>
        <link rel="canonical" href="https://proplusdata.co/careers/hr-recruiter"/>
        <meta property="og:url" content="https://proplusdata.co/careers/hr-recruiter" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="HR Recruiter Career | ProPlus Data" />
        <meta property="og:description" content="Join ProPlus Data as an HR Recruiter. Manage end-to-end recruitment, source candidates, and ensure timely closure of positions." />
      </Helmet>
      <Header1/>
      <JobOpening
        position="HR Recruiter"
        deliverables={deliverables}
        requirements={requirements}
        sectionTitle="Key Responsibilities"
        requirementsTitle="Required Skills & Qualifications"
        jobType="Full time (WFO)"
        about="We are looking for a proactive and result-oriented HR Recruiter to join our team at ProPlus Data. The ideal candidate should have hands-on experience in end-to-end recruitment, candidate sourcing, screening, interview coordination, and onboarding."
      />
      <Footer/>
    </div>
  );
}
