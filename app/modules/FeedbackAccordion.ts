import type { Feedback, FeedbackCategory } from '../../types';

interface FixSuggestion {
  title: string;
  steps: string[];
  example?: string;
}

export const categories = (feedback: Feedback): FeedbackCategory[] => ([
  {
    key: 'ATS',
    label: 'ATS Compatibility',
    score: feedback.ATS.score,
    tips: feedback.ATS.tips,
    icon: 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
    description: 'How well your resume performs with Applicant Tracking Systems'
  },
  {
    key: 'content',
    label: 'Content Quality',
    score: feedback.content.score,
    tips: feedback.content.tips,
    icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
    description: 'Relevance and strength of your resume content'
  },
  {
    key: 'structure',
    label: 'Structure & Organization',
    score: feedback.structure.score,
    tips: feedback.structure.tips,
    icon: 'M19 11H5m14-7H5m14 14H5',
    description: 'How well your resume is organized and flows logically'
  },
  {
    key: 'skills',
    label: 'Skills Section',
    score: feedback.skills.score,
    tips: feedback.skills.tips,
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    description: 'How effectively your skills are presented and highlighted'
  },
  {
    key: 'toneAndStyle',
    label: 'Tone & Style',
    score: feedback.toneAndStyle.score,
    tips: feedback.toneAndStyle.tips,
    icon: 'M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z',
    description: 'Professional tone and communication style'
  }
]);

export const getScoreColor = (score: number) => {
  if (score >= 80) return 'green';
  if (score >= 60) return 'orange';
  return 'red';
};

export const getFixSuggestions = (tip: string): FixSuggestion => {
  // ATS-related fixes
  if (tip.toLowerCase().includes('keyword') || tip.toLowerCase().includes('ats')) {
    return {
      title: 'Optimize for ATS Compatibility',
      steps: [
        'Include exact keywords from the job description',
        'Use standard section headings (Experience, Education, Skills)',
        'Avoid tables, images, and fancy formatting',
        'Use standard fonts (Arial, Calibri, Times New Roman)',
        'Save as .docx format when possible'
      ],
      example: 'Instead of "Worked with customers", use "Managed client relationships and provided exceptional customer service" if those terms appear in the job posting.'
    };
  }

  // Content-related fixes
  if (tip.toLowerCase().includes('quantif') || tip.toLowerCase().includes('measur') || tip.toLowerCase().includes('specific')) {
    return {
      title: 'Add Quantifiable Achievements',
      steps: [
        'Include numbers, percentages, and dollar amounts',
        'Specify the scope and impact of your work',
        'Use action verbs that demonstrate results',
        'Focus on accomplishments, not just responsibilities'
      ],
      example: 'Instead of "Managed social media", write "Increased social media engagement by 45% and grew follower base from 1,200 to 3,800 in 6 months."'
    };
  }

  // Structure-related fixes
  if (tip.toLowerCase().includes('structure') || tip.toLowerCase().includes('organ') || tip.toLowerCase().includes('format')) {
    return {
      title: 'Improve Resume Structure',
      steps: [
        'Use clear, standard section headings',
        'Arrange sections in order of importance',
        'Keep formatting consistent throughout',
        'Use bullet points for easy scanning',
        'Limit resume to 1-2 pages'
      ],
      example: 'Standard structure: Contact Info → Summary → Experience → Education → Skills → Certifications'
    };
  }

  // Skills-related fixes
  if (tip.toLowerCase().includes('skill') || tip.toLowerCase().includes('technical') || tip.toLowerCase().includes('competenc')) {
    return {
      title: 'Enhance Skills Section',
      steps: [
        'List skills mentioned in the job description',
        'Include both hard and soft skills',
        'Group related skills together',
        'Indicate proficiency level where relevant',
        'Keep skills section concise but comprehensive'
      ],
      example: 'Instead of just "Microsoft Office", specify "Microsoft Office Suite (Excel - Advanced, Word, PowerPoint)"'
    };
  }

  // Tone and style-related fixes
  if (tip.toLowerCase().includes('tone') || tip.toLowerCase().includes('style') || tip.toLowerCase().includes('professional')) {
    return {
      title: 'Refine Professional Tone',
      steps: [
        'Use professional language throughout',
        'Start bullet points with strong action verbs',
        'Maintain consistency in tense (past for previous roles)',
        'Avoid slang, abbreviations, or casual language',
        'Focus on achievements and impact'
      ],
      example: 'Instead of "I did stuff at my job", write "Led cross-functional team of 8 members to deliver project 2 weeks ahead of schedule, resulting in $50K cost savings."'
    };
  }

  // Default fallback
  return {
    title: 'General Improvement Suggestions',
    steps: [
      'Review the job description for key requirements',
      'Tailor your resume to match the specific role',
      'Focus on relevant experience and achievements',
      'Use clear, concise language',
      'Proofread for grammar and spelling errors'
    ],
    example: 'Customize your resume for each application by highlighting the most relevant experience and skills for that specific role.'
  };
};

export const getCategoryGradientBg = (score: number) => {
  if (score >= 80) {
    return 'bg-gradient-to-b from-green-50 via-emerald-20 to-teal-0 border-gray-200';
  }
  if (score >= 60) {
    return 'bg-gradient-to-b from-orange-50 via-amber-20 to-yellow-0 border-gray-200';
  }
  return 'bg-gradient-to-b from-red-50 via-rose-20 to-pink-0 border-gray-200';
};

export const getScoreBgColor = (score: number) => {
  if (score >= 80) return 'bg-teal-50 border-teal-200';
  if (score >= 60) return 'bg-orange-50 border-orange-200';
  return 'bg-red-50 border-red-200';
};

export const getTipIcon = (type: "good" | "improve") => {
  return type === 'good' ? '✓' : '→';
};

export const getTipColor = (type: "good" | "improve") => {
  return type === 'good' ? 'var(--color-resume-teal)' : 'var(--color-resume-amber)';
};

export const getTipBgColor = (type: "good" | "improve") => {
  return type === 'good' ? 'bg-teal-50 border-teal-200' : 'bg-orange-50 border-orange-200';
};
