import React from "react";
import { Helmet } from 'react-helmet-async';
import Header1 from '../components/Header1';
import Footer from '../components/Footer';
import JobOpening from '../components/JobOpening';
import '../components/CompanyPages.css';

export default function VoiceSpecialistPage() {
  const deliverables = [
    "Responsible for generating qualified leads for various client projects through outbound telemarketing.",
    "A natural people-person with a positive attitude, high energy and an outgoing personality.",
    "Tech-savvy, with the ability to understand and communicate technical concepts effectively.",
    "Self-motivated, target-driven and proactive, with strong problem-solving abilities.",
    "Good understanding of B2B processes and experience in executing complex and challenging campaigns within defined timelines.",
    "Hands-on experience in BANT, HQL and SQL campaigns.",
    "Excellent verbal communication skills with a polished, confident and professional approach."
  ];

  return (
    <div className="ppd-company-page ppd-company-page--careers">
      <Helmet>
        <title>Voice Specialist Career | ProPlus Data</title>
        <meta name="description" content="Join ProPlus Data as a Voice Specialist. Help customers, verify information, and provide excellent service while growing your career in data intelligence."/>
        <meta name="keywords" content="Voice Specialist job, customer service career, data intelligence jobs, Pune jobs, customer representative jobs"/>
        <link rel="canonical" href="https://proplusdata.co/careers/voice-specialist"/>
        <meta property="og:url" content="https://proplusdata.co/careers/voice-specialist" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Voice Specialist Career | ProPlus Data" />
        <meta property="og:description" content="Join ProPlus Data as a Voice Specialist. Help customers, verify information, and provide excellent service." />
      </Helmet>
      <Header1/>
      <JobOpening
        position="Voice Specialist"
        deliverables={deliverables}
        sectionTitle="What You'll Do"
        jobType={["Day shift", "Full time (WFO)"]}
      />
      <Footer/>
    </div>
  );
}
