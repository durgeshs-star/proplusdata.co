import React from "react";
import JobOpening from "./JobOpening";

export default function WebTechComponent() {
  const deliverables = [
    "Conduct comprehensive web research on technology trends, software solutions, digital tools and industry developments.",
    "Identify and evaluate emerging technologies, AI tools, SaaS platforms and market opportunities.",
    "Use AI-powered research tools and platforms to enhance research efficiency and data collection.",
    "Gather, verify, validate and organize information from multiple online sources.",
    "Research companies, competitors, technology adoption and industry developments.",
    "Analyze and interpret research findings to identify relevant insights and trends.",
    "Prepare structured research reports, summaries, presentations and databases.",
    "Monitor technology news, product launches, updates and innovations relevant to business requirements.",
    "Support internal teams with accurate and relevant technology-related research.",
    "Maintain high standards of data accuracy, quality and consistency while meeting project deadlines."
  ];

  const requirements = [
    "Bachelor's degree in any discipline; preference for IT, Computer Science, Business or related fields.",
    "1–2 years of experience in web research, data research, market research or secondary research.",
    "Strong internet research and information-gathering skills.",
    "Good understanding of technology, software, SaaS platforms and digital tools.",
    "Familiarity with AI-powered research tools and platforms.",
    "Ability to identify reliable sources and validate information for accuracy.",
    "Good analytical, logical thinking and problem-solving abilities.",
    "Proficiency in MS Excel, Google Sheets and other data management tools.",
    "Good written and verbal English communication skills.",
    "High attention to detail with the ability to handle large volumes of data.",
    "Self-motivated, organised and capable of working independently while meeting deadlines."
  ];

  return (
    <JobOpening
      position="Data Researcher"
      deliverables={deliverables}
      requirements={requirements}
      sectionTitle="Key Responsibilities"
      requirementsTitle="Required Skills & Qualifications"
      jobType="Full time (WFO)"
    />
  );
}
