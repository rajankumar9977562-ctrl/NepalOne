import type { AppLang } from '../types/app';

export type AssistantTopicId =
  | 'gk'
  | 'iq'
  | 'loksewa'
  | 'banking'
  | 'english'
  | 'nepali_grammar'
  | 'study_explanation'
  | 'chapter_explanation'
  | 'study_planning'
  | 'learning_guidance';

export interface ChatMessageRecord {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isDemoResponse?: boolean;
}

export interface ChatConversationRecord {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessageRecord[];
}

export const assistantTopics: Array<{
  id: AssistantTopicId;
  labelEn: string;
  labelNe: string;
  samplePromptEn: string;
  samplePromptNe: string;
}> = [
  { id: 'gk', labelEn: 'GK Assistance', labelNe: 'सामान्य ज्ञान', samplePromptEn: 'How should I revise Nepal geography for GK?', samplePromptNe: 'GK मा नेपालको भूगोल कसरी दोहोर्‍याउने?' },
  { id: 'iq', labelEn: 'IQ Assistance', labelNe: 'बौद्धिक परीक्षण', samplePromptEn: 'How do I solve number series questions faster?', samplePromptNe: 'संख्या श्रृंखला प्रश्न छिटो कसरी हल गर्ने?' },
  { id: 'loksewa', labelEn: 'Loksewa Prep', labelNe: 'लोकसेवा तयारी', samplePromptEn: 'Guide me on First vs Second Paper Loksewa prep.', samplePromptNe: 'लोकसेवा प्रथम र द्वितीय पत्र तयारी कसरी गर्ने?' },
  { id: 'banking', labelEn: 'Banking Guidance', labelNe: 'बैंकिङ मार्गदर्शन', samplePromptEn: 'What core banking topics should I review first?', samplePromptNe: 'बैंकिङमा पहिले कुन विषय पढ्नु पर्छ?' },
  { id: 'english', labelEn: 'English Learning', labelNe: 'अंग्रेजी सिकाइ', samplePromptEn: 'Give me a daily English grammar checklist.', samplePromptNe: 'दैनिक अंग्रेजी व्याकरण अभ्यास कसरी गर्ने?' },
  { id: 'nepali_grammar', labelEn: 'Nepali Grammar', labelNe: 'नेपाली व्याकरण', samplePromptEn: 'Key Nepali grammar areas to practice?', samplePromptNe: 'नेपाली व्याकरणमा मुख्य कुन विषय अभ्यास गर्ने?' },
  { id: 'study_explanation', labelEn: 'Study Explanations', labelNe: 'अध्ययन व्याख्या', samplePromptEn: 'How to break down a tough concept simply?', samplePromptNe: 'कठिन विषय सरल रूपमा कसरी बुझ्ने?' },
  { id: 'chapter_explanation', labelEn: 'Chapter Explanations', labelNe: 'अध्याय व्याख्या', samplePromptEn: 'Best method to summarize a new chapter?', samplePromptNe: 'नयाँ अध्यायको सारांश कसरी बनाउने?' },
  { id: 'study_planning', labelEn: 'Study Planning', labelNe: 'अध्ययन योजना', samplePromptEn: 'Suggest a balanced 90-minute daily study plan.', samplePromptNe: '९० मिनेटको दैनिक अध्ययन योजना दिनुहोस्।' },
  { id: 'learning_guidance', labelEn: 'Learning Guidance', labelNe: 'सिकाइ मार्गदर्शन', samplePromptEn: 'How should I use Analytics and bookmarks?', samplePromptNe: 'Analytics र बुकमार्क कसरी उपयोग गर्ने?' },
];

export const createInitialDemoConversation = (): ChatConversationRecord => ({
  id: 'conv_welcome',
  title: 'Welcome · Demo Study Chat',
  updatedAt: Date.now(),
  messages: [
    {
      id: 'msg_welcome',
      role: 'assistant',
      content:
        'Demo AI Assistant: Pick any of the 10 study topics above or ask a question below. All replies are predefined local educational guides — no live AI model or paid API is connected.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemoResponse: true,
    },
  ],
});

/**
 * Generates an honest predefined educational reply in Demo Mode.
 * Never claims to call a live AI model or server-side LLM.
 */
export const getPredefinedDemoReply = (
  prompt: string,
  topic: AssistantTopicId,
  lang: AppLang
): string => {
  const q = prompt.toLowerCase();
  const isNepali = lang === 'ne' || /[\u0900-\u097F]/.test(prompt);

  const resolved: AssistantTopicId =
    q.includes('gk') || q.includes('geography') || q.includes('भूगोल')
      ? 'gk'
      : q.includes('iq') || q.includes('series') || q.includes('श्रृंखला')
        ? 'iq'
        : q.includes('loksewa') || q.includes('kharidar') || q.includes('लोकसेवा')
          ? 'loksewa'
          : q.includes('bank') || q.includes('बैंकिङ')
            ? 'banking'
            : q.includes('english') || q.includes('grammar')
              ? 'english'
              : q.includes('नेपाली') || q.includes('व्याकरण') || q.includes('समास')
                ? 'nepali_grammar'
                : q.includes('plan') || q.includes('schedule') || q.includes('योजना')
                  ? 'study_planning'
                  : q.includes('chapter') || q.includes('अध्याय')
                    ? 'chapter_explanation'
                    : topic;

  const neMap: Record<AssistantTopicId, string> = {
    gk: 'सामान्य ज्ञान (GK): नेपालको भूगोल, इतिहास, संविधान र विज्ञानलाई छोटा बुँदामा विभाजन गरी दैनिक २० मिनेट पुनरावलोकन गर्नुहोस् र Tests बाट समयबद्ध अभ्यास गर्नुहोस्।',
    iq: 'IQ अभ्यास: संख्या श्रृंखला हल गर्दा पहिले अन्तर (+, −), त्यसपछि अनुपात (×, ÷), अनि एकान्तर वा वर्ग/घन ढाँचा क्रमशः जाँच गर्नुहोस्।',
    loksewa: 'लोकसेवा तयारी: प्रथम पत्र (वस्तुगत) का लागि नियमित मक टेस्ट र द्वितीय/तृतीय पत्रका लागि परिचय → मुख्य बुँदा → निष्कर्ष संरचनामा लेखन अभ्यास गर्नुहोस्।',
    banking: 'बैंकिङ मार्गदर्शन: मौद्रिक नीति, वाणिज्य बैंकका कार्य, लेखा आधारभूत र वित्तीय साक्षरताका परिभाषाहरू आफ्नै शब्दमा सारांश बनाएर दोहोर्‍याउनुहोस्।',
    english: 'English सिकाइ: दैनिक Subject-Verb agreement, tense consistency र १० नयाँ शब्द वाक्य प्रयोगसहित अभ्यास गर्नुहोस्।',
    nepali_grammar: 'नेपाली व्याकरण: पदवर्ग, कारक-विभक्ति, सन्धि, समास र शुद्ध हिज्जेलाई दैनिक छोटा उदाहरणहरूमार्फत दोहोर्‍याउनुहोस्।',
    study_explanation: 'अध्ययन व्याख्या विधि: कठिन विषयलाई (१) परिभाषा, (२) ठोस उदाहरण, र (३) परीक्षामा हुनसक्ने सामान्य त्रुटि गरी तीन चरणमा बुझ्नुहोस्।',
    chapter_explanation: 'अध्याय सारांश विधि: पहिले शीर्षकहरू हेर्नुहोस्, मुख्य ३ बुँदा आफ्नै भाषामा लेख्नुहोस् र Learn खण्डमा Revision लग सेभ गर्नुहोस्।',
    study_planning: '९०-मिनेट अध्ययन योजना: ४५ मिनेट मुख्य अध्याय → १५ मिनेट सक्रिय नोट → १० मिनेट विश्राम → २० मिनेट MCQ पुनरावलोकन।',
    learning_guidance: 'सिकाइ मार्गदर्शन: Study Analytics बाट कम स्कोर भएका श्रेणी पहिचान गर्नुहोस् र कठिन प्रश्न बुकमार्क गरी फेरि अभ्यास गर्नुहोस्।',
  };

  const enMap: Record<AssistantTopicId, string> = {
    gk: 'GK tip: Organize Nepal geography, history, constitution, and science into concise bullet sheets. Pair 20 minutes of review with a timed quiz in Tests.',
    iq: 'IQ tip: On number series, check differences first (+/−), then ratios (×/÷), alternating subsequences, and squares/cubes before guessing.',
    loksewa: 'Loksewa tip: Balance timed First Paper objective drills with structured Second/Third Paper outlines (Introduction → Key Points → Conclusion) in the Loksewa Module.',
    banking: 'Banking tip: Start with central vs commercial banking functions, basic accounting equations, monetary policy tools, and crisp short-note definitions.',
    english: 'English tip: Check subject-verb agreement, prepositions, and tense consistency daily. Read one short paragraph and write a 2-sentence summary.',
    nepali_grammar: 'Nepali grammar tip: Practice शब्दवर्ग (parts of speech), कारक-विभक्ति, सन्धि, समास, and spelling rules using short daily sentence drills.',
    study_explanation: 'Concept breakdown: Write (1) a one-sentence definition, (2) one concrete example, and (3) one common exam mistake to avoid.',
    chapter_explanation: 'Chapter summary method: Skim headings first, write 3 key takeaways in your own words, then log a revision entry in the Learn module.',
    study_planning: '90-minute balanced plan: 45 min core chapter → 15 min active recall notes → 10 min break → 20 min timed MCQ review.',
    learning_guidance: 'Learning guidance: Review your real accuracy inside Analytics, prioritize weaker categories, and revisit bookmarked questions weekly.',
  };

  return isNepali
    ? `[डेमो AI सहायक · पूर्वनिर्धारित सामग्री]\n${neMap[resolved]}`
    : `[Demo AI Assistant · Predefined Guide]\n${enMap[resolved]}`;
};
