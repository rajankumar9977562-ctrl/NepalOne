import type { QuestionCategoryId } from './questionBankData';

export type LoksewaLevelId = 'kharidar' | 'nayab_subba' | 'section_officer';
export type LoksewaPageId = 'daily' | 'paper_1' | 'paper_2' | 'paper_3' | 'interview';

export interface LoksewaPaperCfg {
  id: LoksewaPageId;
  titleEn: string;
  titleNe: string;
  enabled: boolean;
  durationMinutes: number;
  marksPerQuestion?: number;
  questionCount?: number;
  category?: QuestionCategoryId;
}

export interface LoksewaDayPlan {
  day: number;
  focusEn: string;
  focusNe: string;
  taskEn: string;
  taskNe: string;
}

export interface LoksewaLevelCfg {
  id: LoksewaLevelId;
  labelEn: string;
  labelNe: string;
  subtitleEn: string;
  subtitleNe: string;
  papers: LoksewaPaperCfg[];
  sevenDayDemoPlan: LoksewaDayPlan[];
  writingPrompts: Record<'paper_2' | 'paper_3', { promptEn: string; outline: string[] }>;
  interviewQuestions: Array<{ qEn: string; qNe: string; guidance: string }>;
}

const buildSevenDays = (levelEn: string, levelNe: string): LoksewaDayPlan[] =>
  Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    focusEn: `Day ${i + 1}: ${levelEn} Core Review (Demo)`,
    focusNe: `दिन ${i + 1}: ${levelNe} मुख्य पुनरावलोकन (डेमो)`,
    taskEn: `Review structured demo notes, practice ${i % 2 === 0 ? 'objective reasoning' : 'short written framing'}, and log revision time.`,
    taskNe: `डेमो नोट पढ्नुहोस्, ${i % 2 === 0 ? 'वस्तुगत अभ्यास' : 'संक्षिप्त लेखन अभ्यास'} गर्नुहोस् र समय अभिलेख राख्नुहोस्।`,
  }));

export const loksewaLevels: LoksewaLevelCfg[] = [
  {
    id: 'kharidar',
    labelEn: 'Kharidar',
    labelNe: 'खरिदार',
    subtitleEn: 'Demo configuration — separate lessons, drafts, and history',
    subtitleNe: 'डेमो संरचना — छुट्टै पाठ, लेखन मस्यौदा र इतिहास',
    papers: [
      { id: 'daily', titleEn: 'Daily Preparation', titleNe: 'दैनिक तयारी', enabled: true, durationMinutes: 30 },
      { id: 'paper_1', titleEn: 'First Paper (Objective)', titleNe: 'प्रथम पत्र (वस्तुगत)', enabled: true, durationMinutes: 30, marksPerQuestion: 2, questionCount: 20, category: 'loksewa' },
      { id: 'paper_2', titleEn: 'Second Paper (Subjective)', titleNe: 'द्वितीय पत्र (विषयगत)', enabled: true, durationMinutes: 45 },
      { id: 'paper_3', titleEn: 'Third Paper (Subjective)', titleNe: 'तृतीय पत्र (विषयगत)', enabled: true, durationMinutes: 45 },
      { id: 'interview', titleEn: 'Interview', titleNe: 'अन्तर्वार्ता', enabled: true, durationMinutes: 15 },
    ],
    sevenDayDemoPlan: buildSevenDays('Kharidar', 'खरिदार'),
    writingPrompts: {
      paper_2: {
        promptEn: 'Demo Prompt: Explain the importance of accurate office record-keeping for timely citizen service delivery.',
        outline: ['Define record-keeping briefly', 'Mention speed, transparency, and accountability', 'Give two practical office examples', 'Conclude concisely'],
      },
      paper_3: {
        promptEn: 'Demo Prompt: Describe the key qualities of courteous frontline public service communication.',
        outline: ['Opening principle of citizen-centric service', 'Clarity, empathy, and neutrality', 'Handling complaints calmly', 'Short summary'],
      },
    },
    interviewQuestions: [
      { qEn: 'Introduce yourself and explain why you chose public service.', qNe: 'आफ्नो परिचय दिनुहोस् र सार्वजनिक सेवा किन रोज्नुभयो?', guidance: 'Keep your introduction concise (60–90 seconds) and link strengths to service discipline.' },
      { qEn: 'How would you handle an impatient visitor at a service desk?', qNe: 'सेवा काउन्टरमा अधीर सेवाग्राहीलाई कसरी सम्हाल्नुहुन्छ?', guidance: 'Emphasize listening calmly, explaining clear procedures, and maintaining politeness.' },
    ],
  },
  {
    id: 'nayab_subba',
    labelEn: 'Nayab Subba',
    labelNe: 'नायब सुब्बा',
    subtitleEn: 'Demo configuration — separate lessons, drafts, and history',
    subtitleNe: 'डेमो संरचना — छुट्टै पाठ, लेखन मस्यौदा र इतिहास',
    papers: [
      { id: 'daily', titleEn: 'Daily Preparation', titleNe: 'दैनिक तयारी', enabled: true, durationMinutes: 40 },
      { id: 'paper_1', titleEn: 'First Paper (Objective)', titleNe: 'प्रथम पत्र (वस्तुगत)', enabled: true, durationMinutes: 30, marksPerQuestion: 2, questionCount: 20, category: 'gk' },
      { id: 'paper_2', titleEn: 'Second Paper (Subjective)', titleNe: 'द्वितीय पत्र (विषयगत)', enabled: true, durationMinutes: 60 },
      { id: 'paper_3', titleEn: 'Third Paper (Subjective)', titleNe: 'तृतीय पत्र (विषयगत)', enabled: true, durationMinutes: 60 },
      { id: 'interview', titleEn: 'Interview', titleNe: 'अन्तर्वार्ता', enabled: true, durationMinutes: 20 },
    ],
    sevenDayDemoPlan: buildSevenDays('Nayab Subba', 'नायब सुब्बा'),
    writingPrompts: {
      paper_2: {
        promptEn: 'Demo Prompt: Discuss how federalism brings public service closer to local communities.',
        outline: ['Brief context of three-tier governance', 'Key local service benefits', 'Coordination challenges', 'Constructive conclusion'],
      },
      paper_3: {
        promptEn: 'Demo Prompt: Outline the role of a Citizen Charter in strengthening administrative accountability.',
        outline: ['Purpose of Citizen Charter', 'Transparency in fees and timelines', 'Practical monitoring habits', 'Conclusion'],
      },
    },
    interviewQuestions: [
      { qEn: 'What does transparency mean in everyday office workflow?', qNe: 'दैनिक कार्यालय कार्यमा पारदर्शिता भन्नाले के बुझ्नुहुन्छ?', guidance: 'Connect transparency to documented steps, clear information, and open communication.' },
      { qEn: 'How do you prioritize urgent tasks when deadlines overlap?', qNe: 'समयसीमा जुध्दा जरुरी कामलाई कसरी प्राथमिकता दिनुहुन्छ?', guidance: 'Describe impact, legal deadlines, and calm upward communication.' },
    ],
  },
  {
    id: 'section_officer',
    labelEn: 'Section Officer',
    labelNe: 'शाखा अधिकृत',
    subtitleEn: 'Demo configuration — separate lessons, drafts, and history',
    subtitleNe: 'डेमो संरचना — छुट्टै पाठ, लेखन मस्यौदा र इतिहास',
    papers: [
      { id: 'daily', titleEn: 'Daily Preparation', titleNe: 'दैनिक तयारी', enabled: true, durationMinutes: 45 },
      { id: 'paper_1', titleEn: 'First Paper (Objective)', titleNe: 'प्रथम पत्र (वस्तुगत)', enabled: true, durationMinutes: 30, marksPerQuestion: 2, questionCount: 20, category: 'iq' },
      { id: 'paper_2', titleEn: 'Second Paper (Subjective)', titleNe: 'द्वितीय पत्र (विषयगत)', enabled: true, durationMinutes: 60 },
      { id: 'paper_3', titleEn: 'Third Paper (Subjective)', titleNe: 'तृतीय पत्र (विषयगत)', enabled: true, durationMinutes: 60 },
      { id: 'interview', titleEn: 'Interview', titleNe: 'अन्तर्वार्ता', enabled: true, durationMinutes: 25 },
    ],
    sevenDayDemoPlan: buildSevenDays('Section Officer', 'शाखा अधिकृत'),
    writingPrompts: {
      paper_2: {
        promptEn: 'Demo Prompt: Analyze the balance between policy consistency and adaptive problem-solving in public management.',
        outline: ['Frame rule-of-law consistency', 'Role of lawful discretion in complex cases', 'Safeguards via documentation and review', 'Balanced conclusion'],
      },
      paper_3: {
        promptEn: 'Demo Prompt: Evaluate key steps for improving inter-agency coordination in service delivery.',
        outline: ['Root causes of fragmented service', 'Shared digital records and focal points', 'Regular review cycles', 'Conclusion'],
      },
    },
    interviewQuestions: [
      { qEn: 'How do you uphold impartiality when facing competing viewpoints?', qNe: 'फरक धारणाहरूबीच निष्पक्षता कसरी कायम राख्नुहुन्छ?', guidance: 'Anchor decisions on facts, rules, and documented reasoning.' },
      { qEn: 'Describe how you would build morale inside a newly assigned team.', qNe: 'नयाँ टोलीको मनोबल कसरी उच्च बनाउनुहुन्छ?', guidance: 'Focus on clear expectations, fair recognition, and listening to bottlenecks.' },
    ],
  },
];

export interface WritingDraftRecord {
  id: string;
  levelId: LoksewaLevelId;
  paperId: 'paper_2' | 'paper_3';
  text: string;
  wordCount: number;
  elapsedSeconds: number;
  checklistDone: number;
  savedAt: string;
}

export interface InterviewRecord {
  id: string;
  levelId: LoksewaLevelId;
  question: string;
  notes: string;
  rating: number;
  seconds: number;
  date: string;
}
