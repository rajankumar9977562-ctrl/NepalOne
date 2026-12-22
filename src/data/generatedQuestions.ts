export type GeneratedCategoryId = 'gk' | 'iq';
export type GeneratedDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface GeneratedQuestion {
  id: string;
  category: GeneratedCategoryId;
  subtopic: string;
  questionEn: string;
  questionNe: string;
  optionsEn: [string, string, string, string];
  optionsNe: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;
  explanationNe: string;
  topicId: string;
  chapterId: string;
  difficulty: GeneratedDifficulty;
  marks: number;
  isDemo: true;
}

// Deterministic pseudo-random helper so question IDs, order, and options stay stable across reloads.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toNeDigits(input: string | number): string {
  const map = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

function pickFour(
  correct: { en: string; ne: string },
  pool: Array<{ en: string; ne: string }>,
  rng: () => number
): { optsEn: [string, string, string, string]; optsNe: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const distractors: Array<{ en: string; ne: string }> = [];
  const used = new Set<string>([correct.en.toLowerCase()]);
  const shuffledPool = [...pool];
  for (let i = shuffledPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
  }
  for (const item of shuffledPool) {
    if (distractors.length === 3) break;
    const key = item.en.toLowerCase();
    if (!used.has(key)) {
      used.add(key);
      distractors.push(item);
    }
  }
  const combined = [correct, ...distractors];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  const idx = combined.findIndex((x) => x.en === correct.en) as 0 | 1 | 2 | 3;
  return {
    optsEn: [combined[0].en, combined[1].en, combined[2].en, combined[3].en],
    optsNe: [combined[0].ne, combined[1].ne, combined[2].ne, combined[3].ne],
    correctIndex: idx,
  };
}

function pickFourNumeric(
  correctVal: number,
  candidates: number[],
  rng: () => number,
  formatEn: (n: number) => string = (n) => String(n),
  formatNe: (n: number) => string = (n) => toNeDigits(n)
) {
  const unique = Array.from(new Set(candidates.filter((n) => n !== correctVal)));
  const pool = unique.map((n) => ({ en: formatEn(n), ne: formatNe(n) }));
  return pickFour({ en: formatEn(correctVal), ne: formatNe(correctVal) }, pool, rng);
}

// ======================= VERIFIED GK DATASETS =======================

const PROVINCES: Array<{ id: string; en: string; ne: string; capitalEn: string; capitalNe: string; count: number }> = [
  { id: 'koshi', en: 'Koshi Province', ne: 'कोशी प्रदेश', capitalEn: 'Biratnagar', capitalNe: 'विराटनगर', count: 14 },
  { id: 'madhesh', en: 'Madhesh Province', ne: 'मधेश प्रदेश', capitalEn: 'Janakpurdham', capitalNe: 'जनकपुरधाम', count: 8 },
  { id: 'bagmati', en: 'Bagmati Province', ne: 'बागमती प्रदेश', capitalEn: 'Hetauda', capitalNe: 'हेटौंडा', count: 13 },
  { id: 'gandaki', en: 'Gandaki Province', ne: 'गण्डकी प्रदेश', capitalEn: 'Pokhara', capitalNe: 'पोखरा', count: 11 },
  { id: 'lumbini', en: 'Lumbini Province', ne: 'लुम्बिनी प्रदेश', capitalEn: 'Rapti Valley (Deukhuri)', capitalNe: 'राप्ती उपत्यका (देउखुरी)', count: 12 },
  { id: 'karnali', en: 'Karnali Province', ne: 'कर्णाली प्रदेश', capitalEn: 'Birendranagar', capitalNe: 'वीरेन्द्रनगर', count: 10 },
  { id: 'sudurpashchim', en: 'Sudurpashchim Province', ne: 'सुदूरपश्चिम प्रदेश', capitalEn: 'Godawari', capitalNe: 'गोदावरी', count: 9 },
];

// All 77 districts of Nepal accurately mapped to province id
const DISTRICTS_77: Array<[string, string, string]> = [
  // Koshi (14)
  ['Bhojpur', 'भोजपुर', 'koshi'], ['Dhankuta', 'धनकुटा', 'koshi'], ['Ilam', 'इलाम', 'koshi'],
  ['Jhapa', 'झापा', 'koshi'], ['Khotang', 'खोटाङ', 'koshi'], ['Morang', 'मोरङ', 'koshi'],
  ['Okhaldhunga', 'ओखलढुङ्गा', 'koshi'], ['Panchthar', 'पाँचथर', 'koshi'], ['Sankhuwasabha', 'संखुवासभा', 'koshi'],
  ['Solukhumbu', 'सोलुखुम्बु', 'koshi'], ['Sunsari', 'सुनसरी', 'koshi'], ['Taplejung', 'ताप्लेजुङ', 'koshi'],
  ['Terhathum', 'तेह्रथुम', 'koshi'], ['Udayapur', 'उदयपुर', 'koshi'],
  // Madhesh (8)
  ['Bara', 'बारा', 'madhesh'], ['Dhanusha', 'धनुषा', 'madhesh'], ['Mahottari', 'महोत्तरी', 'madhesh'],
  ['Parsa', 'पर्सा', 'madhesh'], ['Rautahat', 'रौतहट', 'madhesh'], ['Saptari', 'सप्तरी', 'madhesh'],
  ['Sarlahi', 'सर्लाही', 'madhesh'], ['Siraha', 'सिराहा', 'madhesh'],
  // Bagmati (13)
  ['Bhaktapur', 'भक्तपुर', 'bagmati'], ['Chitwan', 'चितवन', 'bagmati'], ['Dhading', 'धादिङ', 'bagmati'],
  ['Dolakha', 'दोलखा', 'bagmati'], ['Kathmandu', 'काठमाडौँ', 'bagmati'], ['Kavrepalanchok', 'काभ्रेपलाञ्चोक', 'bagmati'],
  ['Lalitpur', 'ललितपुर', 'bagmati'], ['Makwanpur', 'मकवानपुर', 'bagmati'], ['Nuwakot', 'नुवाकोट', 'bagmati'],
  ['Ramechhap', 'रामेछाप', 'bagmati'], ['Rasuwa', 'रसुवा', 'bagmati'], ['Sindhuli', 'सिन्धुली', 'bagmati'],
  ['Sindhupalchok', 'सिन्धुपाल्चोक', 'bagmati'],
  // Gandaki (11)
  ['Baglung', 'बागलुङ', 'gandaki'], ['Gorkha', 'गोरखा', 'gandaki'], ['Kaski', 'कास्की', 'gandaki'],
  ['Lamjung', 'लमजुङ', 'gandaki'], ['Manang', 'मनाङ', 'gandaki'], ['Mustang', 'मुस्ताङ', 'gandaki'],
  ['Myagdi', 'म्याग्दी', 'gandaki'], ['Nawalpur', 'नवलपुर', 'gandaki'], ['Parbat', 'पर्वत', 'gandaki'],
  ['Syangja', 'स्याङ्जा', 'gandaki'], ['Tanahun', 'तनहुँ', 'gandaki'],
  // Lumbini (12)
  ['Arghakhanchi', 'अर्घाखाँची', 'lumbini'], ['Banke', 'बाँके', 'lumbini'], ['Bardiya', 'बर्दिया', 'lumbini'],
  ['Dang', 'दाङ', 'lumbini'], ['Gulmi', 'गुल्मी', 'lumbini'], ['Kapilvastu', 'कपिलवस्तु', 'lumbini'],
  ['Palpa', 'पाल्पा', 'lumbini'], ['Parasi', 'परासी', 'lumbini'], ['Pyuthan', 'प्यूठान', 'lumbini'],
  ['Rolpa', 'रोल्पा', 'lumbini'], ['Rukum East', 'रुकुम पूर्व', 'lumbini'], ['Rupandehi', 'रुपन्देही', 'lumbini'],
  // Karnali (10)
  ['Dailekh', 'दैलेख', 'karnali'], ['Dolpa', 'डोल्पा', 'karnali'], ['Humla', 'हुम्ला', 'karnali'],
  ['Jajarkot', 'जाजरकोट', 'karnali'], ['Jumla', 'जुम्ला', 'karnali'], ['Kalikot', 'कालिकोट', 'karnali'],
  ['Mugu', 'मुगु', 'karnali'], ['Rukum West', 'रुकुम पश्चिम', 'karnali'], ['Salyan', 'सल्यान', 'karnali'],
  ['Surkhet', 'सुर्खेत', 'karnali'],
  // Sudurpashchim (9)
  ['Achham', 'अछाम', 'sudurpashchim'], ['Baitadi', 'बैतडी', 'sudurpashchim'], ['Bajhang', 'बझाङ', 'sudurpashchim'],
  ['Bajura', 'बाजुरा', 'sudurpashchim'], ['Dadeldhura', 'डडेलधुरा', 'sudurpashchim'], ['Darchula', 'दार्चुला', 'sudurpashchim'],
  ['Doti', 'डोटी', 'sudurpashchim'], ['Kailali', 'कैलाली', 'sudurpashchim'], ['Kanchanpur', 'कञ्चनपुर', 'sudurpashchim'],
];

// [countryEn, countryNe, capitalEn, capitalNe, continentEn, continentNe, currencyEn, currencyNe]
const COUNTRIES: Array<[string, string, string, string, string, string, string, string]> = [
  ['India', 'भारत', 'New Delhi', 'नयाँ दिल्ली', 'Asia', 'एसिया', 'Indian Rupee (INR)', 'भारतीय रुपैयाँ'],
  ['China', 'चीन', 'Beijing', 'बेइजिङ', 'Asia', 'एसिया', 'Renminbi / Yuan (CNY)', 'युआन'],
  ['Bangladesh', 'बंगलादेश', 'Dhaka', 'ढाका', 'Asia', 'एसिया', 'Bangladeshi Taka (BDT)', 'टाका'],
  ['Bhutan', 'भुटान', 'Thimphu', 'थिम्पु', 'Asia', 'एसिया', 'Ngultrum (BTN)', 'ङुल्त्रुम'],
  ['Pakistan', 'पाकिस्तान', 'Islamabad', 'इस्लामाबाद', 'Asia', 'एसिया', 'Pakistani Rupee (PKR)', 'पाकिस्तानी रुपैयाँ'],
  ['Sri Lanka', 'श्रीलंका', 'Sri Jayawardenepura Kotte', 'श्री जयवर्धनेपुरा कोट्टे', 'Asia', 'एसिया', 'Sri Lankan Rupee (LKR)', 'श्रीलंकन रुपैयाँ'],
  ['Maldives', 'माल्दिभ्स', 'Male', 'माले', 'Asia', 'एसिया', 'Rufiyaa (MVR)', 'रुफिया'],
  ['Afghanistan', 'अफगानिस्तान', 'Kabul', 'काबुल', 'Asia', 'एसिया', 'Afghani (AFN)', 'अफगानी'],
  ['Japan', 'जापान', 'Tokyo', 'टोकियो', 'Asia', 'एसिया', 'Yen (JPY)', 'येन'],
  ['South Korea', 'दक्षिण कोरिया', 'Seoul', 'सियोल', 'Asia', 'एसिया', 'Won (KRW)', 'वोन'],
  ['Thailand', 'थाइल्याण्ड', 'Bangkok', 'बैंकक', 'Asia', 'एसिया', 'Baht (THB)', 'बाहत'],
  ['Vietnam', 'भियतनाम', 'Hanoi', 'हनोई', 'Asia', 'एसिया', 'Dong (VND)', 'डङ'],
  ['Malaysia', 'मलेसिया', 'Kuala Lumpur', 'क्वालालम्पुर', 'Asia', 'एसिया', 'Ringgit (MYR)', 'रिङ्गिट'],
  ['Singapore', 'सिंगापुर', 'Singapore', 'सिंगापुर', 'Asia', 'एसिया', 'Singapore Dollar (SGD)', 'सिंगापुर डलर'],
  ['Indonesia', 'इन्डोनेसिया', 'Jakarta', 'जकार्ता', 'Asia', 'एसिया', 'Rupiah (IDR)', 'रुपिया'],
  ['Philippines', 'फिलिपिन्स', 'Manila', 'मनिला', 'Asia', 'एसिया', 'Philippine Peso (PHP)', 'पेसो'],
  ['Myanmar', 'म्यानमार', 'Naypyidaw', 'नेपिड', 'Asia', 'एसिया', 'Kyat (MMK)', 'क्यात'],
  ['Cambodia', 'कम्बोडिया', 'Phnom Penh', 'नोम पेन्ह', 'Asia', 'एसिया', 'Riel (KHR)', 'रियल'],
  ['Laos', 'लाओस', 'Vientiane', 'भिएन्टियान', 'Asia', 'एसिया', 'Kip (LAK)', 'किप'],
  ['Mongolia', 'मंगोलिया', 'Ulaanbaatar', 'उलानबाटोर', 'Asia', 'एसिया', 'Tugrik (MNT)', 'तुग्रिक'],
  ['Saudi Arabia', 'साउदी अरेबिया', 'Riyadh', 'रियाद', 'Asia', 'एसिया', 'Saudi Riyal (SAR)', 'साउदी रियाल'],
  ['Qatar', 'कतार', 'Doha', 'दोहा', 'Asia', 'एसिया', 'Qatari Riyal (QAR)', 'कतारी रियाल'],
  ['United Arab Emirates', 'संयुक्त अरब इमिरेट्स', 'Abu Dhabi', 'अबुधाबी', 'Asia', 'एसिया', 'UAE Dirham (AED)', 'दिर्हाम'],
  ['Kuwait', 'कुवेत', 'Kuwait City', 'कुवेत सिटी', 'Asia', 'एसिया', 'Kuwaiti Dinar (KWD)', 'कुवेती दिनार'],
  ['Oman', 'ओमान', 'Muscat', 'मस्कट', 'Asia', 'एसिया', 'Omani Rial (OMR)', 'ओमानी रियाल'],
  ['Bahrain', 'बहराइन', 'Manama', 'मनामा', 'Asia', 'एसिया', 'Bahraini Dinar (BHD)', 'बहराइनी दिनार'],
  ['Iran', 'इरान', 'Tehran', 'तेहरान', 'Asia', 'एसिया', 'Iranian Rial (IRR)', 'इरानी रियाल'],
  ['Iraq', 'इराक', 'Baghdad', 'बगदाद', 'Asia', 'एसिया', 'Iraqi Dinar (IQD)', 'इराकी दिनार'],
  ['Jordan', 'जोर्डन', 'Amman', 'अम्मान', 'Asia', 'एसिया', 'Jordanian Dinar (JOD)', 'जोर्डनियन दिनार'],
  ['Israel', 'इजरायल', 'Jerusalem', 'जेरुसेलम', 'Asia', 'एसिया', 'New Shekel (ILS)', 'सेकेल'],
  ['Turkey', 'टर्की', 'Ankara', 'अंकारा', 'Asia', 'एसिया', 'Turkish Lira (TRY)', 'लिरा'],
  ['Russia', 'रसिया', 'Moscow', 'मस्को', 'Europe', 'युरोप', 'Russian Ruble (RUB)', 'रुबल'],
  ['United Kingdom', 'संयुक्त अधिराज्य', 'London', 'लन्डन', 'Europe', 'युरोप', 'Pound Sterling (GBP)', 'पाउन्ड स्टर्लिङ'],
  ['France', 'फ्रान्स', 'Paris', 'पेरिस', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Germany', 'जर्मनी', 'Berlin', 'बर्लिन', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Italy', 'इटाली', 'Rome', 'रोम', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Spain', 'स्पेन', 'Madrid', 'म्याड्रिड', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Portugal', 'पोर्चुगल', 'Lisbon', 'लिस्बन', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Netherlands', 'नेदरल्याण्ड्स', 'Amsterdam', 'एम्स्टर्डम', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Belgium', 'बेल्जियम', 'Brussels', 'ब्रसेल्स', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Switzerland', 'स्विट्जरल्याण्ड', 'Bern', 'बर्न', 'Europe', 'युरोप', 'Swiss Franc (CHF)', 'स्विस फ्र्यांक'],
  ['Austria', 'अष्ट्रिया', 'Vienna', 'भियना', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Poland', 'पोल्याण्ड', 'Warsaw', 'वार्सा', 'Europe', 'युरोप', 'Zloty (PLN)', 'ज्लोटी'],
  ['Sweden', 'स्विडेन', 'Stockholm', 'स्टकहोम', 'Europe', 'युरोप', 'Swedish Krona (SEK)', 'क्रोना'],
  ['Norway', 'नर्वे', 'Oslo', 'ओस्लो', 'Europe', 'युरोप', 'Norwegian Krone (NOK)', 'क्रोन'],
  ['Denmark', 'डेनमार्क', 'Copenhagen', 'कोपनहेगन', 'Europe', 'युरोप', 'Danish Krone (DKK)', 'क्रोन'],
  ['Finland', 'फिनल्याण्ड', 'Helsinki', 'हेलसिंकी', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Greece', 'ग्रिस', 'Athens', 'एथेन्स', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Czechia', 'चेकिया', 'Prague', 'प्राग', 'Europe', 'युरोप', 'Czech Koruna (CZK)', 'कोरुना'],
  ['Hungary', 'हंगेरी', 'Budapest', 'बुडापेस्ट', 'Europe', 'युरोप', 'Forint (HUF)', 'फोरिन्ट'],
  ['Romania', 'रोमानिया', 'Bucharest', 'बुखारेस्ट', 'Europe', 'युरोप', 'Romanian Leu (RON)', 'ल्यु'],
  ['Ukraine', 'युक्रेन', 'Kyiv', 'किभ', 'Europe', 'युरोप', 'Hryvnia (UAH)', 'रिभनिया'],
  ['Ireland', 'आयरल्याण्ड', 'Dublin', 'डब्लिन', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Iceland', 'आइसल्याण्ड', 'Reykjavik', 'रेक्जाभिक', 'Europe', 'युरोप', 'Icelandic Krona (ISK)', 'क्रोना'],
  ['United States', 'संयुक्त राज्य अमेरिका', 'Washington, D.C.', 'वाशिंगटन डि.सी.', 'North America', 'उत्तर अमेरिका', 'US Dollar (USD)', 'अमेरिकी डलर'],
  ['Canada', 'क्यानडा', 'Ottawa', 'ओटावा', 'North America', 'उत्तर अमेरिका', 'Canadian Dollar (CAD)', 'क्यानेडियन डलर'],
  ['Mexico', 'मेक्सिको', 'Mexico City', 'मेक्सिको सिटी', 'North America', 'उत्तर अमेरिका', 'Mexican Peso (MXN)', 'मेक्सिकन पेसो'],
  ['Cuba', 'क्युबा', 'Havana', 'हवाना', 'North America', 'उत्तर अमेरिका', 'Cuban Peso (CUP)', 'क्युबन पेसो'],
  ['Jamaica', 'जमैका', 'Kingston', 'किङ्सटन', 'North America', 'उत्तर अमेरिका', 'Jamaican Dollar (JMD)', 'जमैकन डलर'],
  ['Brazil', 'ब्राजिल', 'Brasilia', 'ब्रासिलिया', 'South America', 'दक्षिण अमेरिका', 'Brazilian Real (BRL)', 'रियल'],
  ['Argentina', 'अर्जेन्टिना', 'Buenos Aires', 'ब्युनस आयर्स', 'South America', 'दक्षिण अमेरिका', 'Argentine Peso (ARS)', 'अर्जेन्टाइन पेसो'],
  ['Chile', 'चिली', 'Santiago', 'स्यान्टियागो', 'South America', 'दक्षिण अमेरिका', 'Chilean Peso (CLP)', 'चिलियन पेसो'],
  ['Peru', 'पेरु', 'Lima', 'लिमा', 'South America', 'दक्षिण अमेरिका', 'Sol (PEN)', 'सोल'],
  ['Colombia', 'कोलम्बिया', 'Bogota', 'बोगोटा', 'South America', 'दक्षिण अमेरिका', 'Colombian Peso (COP)', 'कोलम्बियन पेसो'],
  ['Ecuador', 'इक्वेडर', 'Quito', 'क्विटो', 'South America', 'दक्षिण अमेरिका', 'US Dollar (USD)', 'अमेरिकी डलर'],
  ['Bolivia', 'बोलिभिया', 'Sucre', 'सुक्रे', 'South America', 'दक्षिण अमेरिका', 'Boliviano (BOB)', 'बोलिभियानो'],
  ['Uruguay', 'उरुग्वे', 'Montevideo', 'मोन्टेभिडियो', 'South America', 'दक्षिण अमेरिका', 'Uruguayan Peso (UYU)', 'उरुग्वेयन पेसो'],
  ['Venezuela', 'भेनेजुएला', 'Caracas', 'काराकास', 'South America', 'दक्षिण अमेरिका', 'Bolivar (VES)', 'बोलिभार'],
  ['Egypt', 'इजिप्ट', 'Cairo', 'कायरो', 'Africa', 'अफ्रिका', 'Egyptian Pound (EGP)', 'इजिप्टियन पाउन्ड'],
  ['South Africa', 'दक्षिण अफ्रिका', 'Pretoria', 'प्रिटोरिया', 'Africa', 'अफ्रिका', 'Rand (ZAR)', 'र्‍यान्ड'],
  ['Kenya', 'केन्या', 'Nairobi', 'नैरोबी', 'Africa', 'अफ्रिका', 'Kenyan Shilling (KES)', 'सिलिङ'],
  ['Nigeria', 'नाइजेरिया', 'Abuja', 'अबुजा', 'Africa', 'अफ्रिका', 'Naira (NGN)', 'नाइरा'],
  ['Ethiopia', 'इथियोपिया', 'Addis Ababa', 'अदिस अबाबा', 'Africa', 'अफ्रिका', 'Birr (ETB)', 'बिर'],
  ['Morocco', 'मोरोक्को', 'Rabat', 'रबात', 'Africa', 'अफ्रिका', 'Moroccan Dirham (MAD)', 'दिर्हाम'],
  ['Algeria', 'अल्जेरिया', 'Algiers', 'अल्जियर्स', 'Africa', 'अफ्रिका', 'Algerian Dinar (DZD)', 'दिनार'],
  ['Ghana', 'घाना', 'Accra', 'अक्रा', 'Africa', 'अफ्रिका', 'Cedi (GHS)', 'सेडी'],
  ['Tanzania', 'तान्जानिया', 'Dodoma', 'डोडोमा', 'Africa', 'अफ्रिका', 'Tanzanian Shilling (TZS)', 'सिलिङ'],
  ['Uganda', 'युगान्डा', 'Kampala', 'कम्पाला', 'Africa', 'अफ्रिका', 'Ugandan Shilling (UGX)', 'सिलिङ'],
  ['Zimbabwe', 'जिम्बाब्वे', 'Harare', 'हरारे', 'Africa', 'अफ्रिका', 'ZiG (ZWG)', 'जिग'],
  ['Australia', 'अष्ट्रेलिया', 'Canberra', 'क्यानबेरा', 'Oceania', 'ओसियानिया', 'Australian Dollar (AUD)', 'अष्ट्रेलियन डलर'],
  ['New Zealand', 'न्युजिल्याण्ड', 'Wellington', 'वेलिङ्टन', 'Oceania', 'ओसियानिया', 'New Zealand Dollar (NZD)', 'न्युजिल्याण्ड डलर'],
  ['Fiji', 'फिजी', 'Suva', 'सुवा', 'Oceania', 'ओसियानिया', 'Fijian Dollar (FJD)', 'फिजियन डलर'],
  ['Kazakhstan', 'कजाकस्तान', 'Astana', 'अस्ताना', 'Asia', 'एसिया', 'Tenge (KZT)', 'तेङ्गे'],
  ['Uzbekistan', 'उज्बेकिस्तान', 'Tashkent', 'ताशकन्द', 'Asia', 'एसिया', 'Som (UZS)', 'सोम'],
  ['Azerbaijan', 'अजरबैजान', 'Baku', 'बाकु', 'Asia', 'एसिया', 'Manat (AZN)', 'मनात'],
  ['Georgia', 'जर्जिया', 'Tbilisi', 'तिब्लिसी', 'Europe', 'युरोप', 'Lari (GEL)', 'लारी'],
  ['Taiwan', 'ताइवान', 'Taipei', 'ताइपेई', 'Asia', 'एसिया', 'New Taiwan Dollar (TWD)', 'ताइवान डलर'],
  ['North Korea', 'उत्तर कोरिया', 'Pyongyang', 'प्योङ्याङ', 'Asia', 'एसिया', 'North Korean Won (KPW)', 'उत्तर कोरियन वोन'],
  ['Brunei', 'ब्रुनाई', 'Bandar Seri Begawan', 'बन्दर सेरी बेगवान', 'Asia', 'एसिया', 'Brunei Dollar (BND)', 'ब्रुनाई डलर'],
  ['East Timor', 'पूर्वी टिमोर', 'Dili', 'डिली', 'Asia', 'एसिया', 'US Dollar (USD)', 'अमेरिकी डलर'],
  ['Cyprus', 'साइप्रस', 'Nicosia', 'निकोसिया', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Luxembourg', 'लक्जमबर्ग', 'Luxembourg City', 'लक्जमबर्ग सिटी', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Croatia', 'क्रोएसिया', 'Zagreb', 'जाग्रेब', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Serbia', 'सर्बिया', 'Belgrade', 'बेलग्रेड', 'Europe', 'युरोप', 'Serbian Dinar (RSD)', 'दिनार'],
  ['Bulgaria', 'बुल्गेरिया', 'Sofia', 'सोफिया', 'Europe', 'युरोप', 'Lev (BGN)', 'लेभ'],
  ['Slovakia', 'स्लोभाकिया', 'Bratislava', 'ब्राटिस्लाभा', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Slovenia', 'स्लोभेनिया', 'Ljubljana', 'ल्युब्लियाना', 'Europe', 'युरोप', 'Euro (EUR)', 'युरो'],
  ['Tunisia', 'ट्युनिसिया', 'Tunis', 'ट्युनिस', 'Africa', 'अफ्रिका', 'Tunisian Dinar (TND)', 'दिनार'],
  ['Senegal', 'सेनेगल', 'Dakar', 'डकार', 'Africa', 'अफ्रिका', 'West African CFA Franc (XOF)', 'सि एफ ए फ्र्यांक'],
  ['Sudan', 'सुडान', 'Khartoum', 'खार्तुम', 'Africa', 'अफ्रिका', 'Sudanese Pound (SDG)', 'सुडानी पाउन्ड'],
];

// [symbol, nameEn, nameNe, atomicNumber]
const ELEMENTS: Array<[string, string, string, number]> = [
  ['H', 'Hydrogen', 'हाइड्रोजन', 1], ['He', 'Helium', 'हिलियम', 2], ['Li', 'Lithium', 'लिथियम', 3],
  ['Be', 'Beryllium', 'बेरिलियम', 4], ['B', 'Boron', 'बोरोन', 5], ['C', 'Carbon', 'कार्बन', 6],
  ['N', 'Nitrogen', 'नाइट्रोजन', 7], ['O', 'Oxygen', 'अक्सिजन', 8], ['F', 'Fluorine', 'फ्लोरिन', 9],
  ['Ne', 'Neon', 'नियोन', 10], ['Na', 'Sodium', 'सोडियम', 11], ['Mg', 'Magnesium', 'म्याग्नेसियम', 12],
  ['Al', 'Aluminium', 'अल्मुनियम', 13], ['Si', 'Silicon', 'सिलिकन', 14], ['P', 'Phosphorus', 'फस्फोरस', 15],
  ['S', 'Sulfur', 'सल्फर', 16], ['Cl', 'Chlorine', 'क्लोरिन', 17], ['Ar', 'Argon', 'आर्गन', 18],
  ['K', 'Potassium', 'पोटासियम', 19], ['Ca', 'Calcium', 'क्याल्सियम', 20], ['Ti', 'Titanium', 'टाइटेनियम', 22],
  ['Cr', 'Chromium', 'क्रोमियम', 24], ['Mn', 'Manganese', 'म्याङ्गानिज', 25], ['Fe', 'Iron', 'फलाम', 26],
  ['Co', 'Cobalt', 'कोबाल्ट', 27], ['Ni', 'Nickel', 'निकेल', 28], ['Cu', 'Copper', 'तामा', 29],
  ['Zn', 'Zinc', 'जस्ता', 30], ['Br', 'Bromine', 'ब्रोमिन', 35], ['Kr', 'Krypton', 'क्रिप्टन', 36],
  ['Ag', 'Silver', 'चाँदी', 47], ['Sn', 'Tin', 'टिन', 50], ['I', 'Iodine', 'आयोडिन', 53],
  ['Xe', 'Xenon', 'जेनन', 54], ['Ba', 'Barium', 'बेरियम', 56], ['W', 'Tungsten', 'टङ्गस्टन', 74],
  ['Pt', 'Platinum', 'प्लाटिनम', 78], ['Au', 'Gold', 'सुन', 79], ['Hg', 'Mercury', 'पारो', 80],
  ['Pb', 'Lead', 'सिसा', 82], ['U', 'Uranium', 'युरेनियम', 92],
];

// [quantityEn, quantityNe, unitEn, unitNe]
const SI_UNITS: Array<[string, string, string, string]> = [
  ['Force', 'बल', 'Newton (N)', 'न्युटन (N)'],
  ['Energy / Work', 'ऊर्जा / कार्य', 'Joule (J)', 'जुल (J)'],
  ['Power', 'शक्ति', 'Watt (W)', 'वाट (W)'],
  ['Pressure', 'चाप', 'Pascal (Pa)', 'पास्कल (Pa)'],
  ['Electric Current', 'विद्युत प्रवाह', 'Ampere (A)', 'एम्पियर (A)'],
  ['Voltage / Potential Difference', 'भोल्टेज', 'Volt (V)', 'भोल्ट (V)'],
  ['Electrical Resistance', 'विद्युत अवरोध', 'Ohm (Ω)', 'ओम (Ω)'],
  ['Frequency', 'आवृत्ति', 'Hertz (Hz)', 'हर्ट्ज (Hz)'],
  ['Electric Charge', 'विद्युत चार्ज', 'Coulomb (C)', 'कुलम्ब (C)'],
  ['Temperature (SI base)', 'तापक्रम (SI एकाइ)', 'Kelvin (K)', 'केल्भिन (K)'],
  ['Luminous Intensity', 'प्रकाश तीव्रता', 'Candela (cd)', 'क्यान्डेला (cd)'],
  ['Amount of Substance', 'पदार्थको परिमाण', 'Mole (mol)', 'मोल (mol)'],
  ['Length', 'लम्बाइ', 'Meter (m)', 'मिटर (m)'],
  ['Mass', 'पिण्ड', 'Kilogram (kg)', 'किलोग्राम (kg)'],
  ['Time', 'समय', 'Second (s)', 'सेकेन्ड (s)'],
  ['Magnetic Flux', 'चुम्बकीय फ्लक्स', 'Weber (Wb)', 'वेबर (Wb)'],
  ['Magnetic Flux Density', 'चुम्बकीय क्षेत्र तीव्रता', 'Tesla (T)', 'टेस्ला (T)'],
  ['Capacitance', 'क्यापासिटान्स', 'Farad (F)', 'फ्याराड (F)'],
  ['Inductance', 'इन्डक्टान्स', 'Henry (H)', 'हेनरी (H)'],
  ['Radioactivity', 'रेडियोधर्मिता', 'Becquerel (Bq)', 'बेकुरेल (Bq)'],
  ['Sound Intensity Level', 'ध्वनि तीव्रता स्तर', 'Decibel (dB)', 'डेसिबल (dB)'],
  ['Electric Conductance', 'विद्युत चालकता', 'Siemens (S)', 'सिमेन्स (S)'],
];

// Nepal Peaks [nameEn, nameNe, heightM, districtEn, districtNe]
const NEPAL_PEAKS: Array<[string, string, number, string, string]> = [
  ['Mount Everest (Sagarmatha)', 'सगरमाथा', 8848.86, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Kanchenjunga', 'कञ्चनजङ्घा', 8586, 'Taplejung', 'ताप्लेजुङ'],
  ['Lhotse', 'ल्होत्से', 8516, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Makalu', 'मकालु', 8485, 'Sankhuwasabha', 'संखुवासभा'],
  ['Cho Oyu', 'चो ओयु', 8188, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Dhaulagiri I', 'धवलागिरि प्रथम', 8167, 'Myagdi', 'म्याग्दी'],
  ['Manaslu', 'मनास्लु', 8163, 'Gorkha', 'गोरखा'],
  ['Annapurna I', 'अन्नपूर्ण प्रथम', 8091, 'Kaski / Myagdi', 'कास्की / म्याग्दी'],
  ['Gyachung Kang', 'ग्याचुङ काङ', 7952, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Nuptse', 'नुप्त्से', 7861, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Api', 'अपी', 7132, 'Darchula', 'दार्चुला'],
  ['Saipal', 'साइपाल', 7031, 'Bajhang', 'बझाङ'],
  ['Langtang Lirung', 'लाङटाङ लिरुङ', 7227, 'Rasuwa', 'रसुवा'],
  ['Ganesh Himal I (Yangra)', 'गणेश हिमाल प्रथम', 7422, 'Rasuwa / Dhading', 'रसुवा / धादिङ'],
  ['Machapuchare', 'माछापुच्छ्रे', 6993, 'Kaski', 'कास्की'],
  ['Ama Dablam', 'आमा दब्लम', 6812, 'Solukhumbu', 'सोलुखुम्बु'],
  ['Jugal (Gyaltzen)', 'जुगल हिमाल', 6151, 'Sindhupalchok', 'सिन्धुपाल्चोक'],
  ['Kanjiroba', 'कान्जिरोबा', 6883, 'Dolpa', 'डोल्पा'],
];

// Nepal National Parks [nameEn, nameNe, locationEn, locationNe]
const NATIONAL_PARKS: Array<[string, string, string, string]> = [
  ['Chitwan National Park', 'चितवन राष्ट्रिय निकुञ्ज', 'Chitwan', 'चितवन'],
  ['Sagarmatha National Park', 'सगरमाथा राष्ट्रिय निकुञ्ज', 'Solukhumbu', 'सोलुखुम्बु'],
  ['Bardiya National Park', 'बर्दिया राष्ट्रिय निकुञ्ज', 'Bardiya', 'बर्दिया'],
  ['Rara National Park', 'रारा राष्ट्रिय निकुञ्ज', 'Mugu / Jumla', 'मुगु / जुम्ला'],
  ['Shey Phoksundo National Park', 'शे-फोक्सुन्डो राष्ट्रिय निकुञ्ज', 'Dolpa / Mugu', 'डोल्पा / मुगु'],
  ['Langtang National Park', 'लाङटाङ राष्ट्रिय निकुञ्ज', 'Rasuwa / Nuwakot / Sindhupalchok', 'रसुवा / नुवाकोट / सिन्धुपाल्चोक'],
  ['Makalu Barun National Park', 'मकालु बरुण राष्ट्रिय निकुञ्ज', 'Sankhuwasabha / Solukhumbu', 'संखुवासभा / सोलुखुम्बु'],
  ['Khaptad National Park', 'खप्तड राष्ट्रिय निकुञ्ज', 'Bajhang / Bajura / Doti / Achham', 'बझाङ / बाजुरा / डोटी / अछाम'],
  ['Shuklaphanta National Park', 'शुक्लाफाँटा राष्ट्रिय निकुञ्ज', 'Kanchanpur', 'कञ्चनपुर'],
  ['Banke National Park', 'बाँके राष्ट्रिय निकुञ्ज', 'Banke', 'बाँके'],
  ['Parsa National Park', 'पर्सा राष्ट्रिय निकुञ्ज', 'Parsa / Bara / Makwanpur', 'पर्सा / बारा / मकवानपुर'],
  ['Shivapuri Nagarjun National Park', 'शिवपुरी नागार्जुन राष्ट्रिय निकुञ्ज', 'Kathmandu / Nuwakot / Sindhupalchok', 'काठमाडौँ / नुवाकोट / सिन्धुपाल्चोक'],
];

// Nepal Lakes [nameEn, nameNe, districtEn, districtNe]
const NEPAL_LAKES: Array<[string, string, string, string]> = [
  ['Rara Lake', 'रारा ताल', 'Mugu', 'मुगु'],
  ['Shey Phoksundo Lake', 'शे-फोक्सुन्डो ताल', 'Dolpa', 'डोल्पा'],
  ['Phewa Lake', 'फेवा ताल', 'Kaski', 'कास्की'],
  ['Begnas Lake', 'बेगनास ताल', 'Kaski', 'कास्की'],
  ['Rupa Lake', 'रुपा ताल', 'Kaski', 'कास्की'],
  ['Tilicho Lake', 'तिलिचो ताल', 'Manang', 'मनाङ'],
  ['Gosaikunda Lake', 'गोसाइँकुण्ड', 'Rasuwa', 'रसुवा'],
  ['Ghodaghodi Lake', 'घोडाघोडी ताल', 'Kailali', 'कैलाली'],
  ['Bishazari Tal', 'बीसहजारी ताल', 'Chitwan', 'चितवन'],
  ['Jagadishpur Reservoir', 'जगदीशपुर ताल', 'Kapilvastu', 'कपिलवस्तु'],
  ['Mai Pokhari', 'माईपोखरी', 'Ilam', 'इलाम'],
  ['Indra Sarovar', 'इन्द्रसरोवर', 'Makwanpur', 'मकवानपुर'],
  ['Kupinde Daha', 'कुपिण्डे दह', 'Salyan', 'सल्यान'],
  ['Syarpu Lake', 'स्यार्पु ताल', 'Rukum West', 'रुकुम पश्चिम'],
  ['Bulbule Lake', 'बुलबुले ताल', 'Surkhet', 'सुर्खेत'],
  ['Chho Rolpa', 'छो रोल्पा', 'Dolakha', 'दोलखा'],
  ['Imja Tsho', 'इम्जा ताल', 'Solukhumbu', 'सोलुखुम्बु'],
  ['Kajiraba / Gokyo Lakes', 'गोक्यो ताल', 'Solukhumbu', 'सोलुखुम्बु'],
];

// Scientific Instruments [nameEn, nameNe, measureEn, measureNe]
const INSTRUMENTS: Array<[string, string, string, string]> = [
  ['Barometer', 'ब्यारोमिटर', 'Atmospheric pressure', 'वायुमण्डलीय चाप'],
  ['Thermometer', 'थर्मोमिटर', 'Temperature', 'तापक्रम'],
  ['Hygrometer', 'हाइग्रोमिटर', 'Humidity', 'आर्द्रता'],
  ['Anemometer', 'एनिमोमिटर', 'Wind speed', 'हावाको गति'],
  ['Seismograph', 'सिस्मोग्राफ', 'Earthquake waves', 'भूकम्पीय तरङ्ग'],
  ['Ammeter', 'एमिटर', 'Electric current', 'विद्युत प्रवाह'],
  ['Voltmeter', 'भोल्टमिटर', 'Electrical voltage', 'भोल्टेज'],
  ['Lactometer', 'ल्याक्टोमिटर', 'Purity / density of milk', 'दूधको शुद्धता/घनत्व'],
  ['Sphygmomanometer', 'स्फिग्मोम्यानोमिटर', 'Blood pressure', 'रक्तचाप'],
  ['Stethoscope', 'स्टेथोस्कोप', 'Heart and lung sounds', 'मुटु र फोक्सोको धड्कन'],
  ['Fathometer', 'फ्याथोमिटर', 'Depth of ocean', 'समुद्रको गहिराइ'],
  ['Odometer', 'ओडोमिटर', 'Distance traveled by vehicle', 'सवारी साधनले पार गरेको दूरी'],
  ['Speedometer', 'स्पिडोमिटर', 'Instantaneous speed of vehicle', 'सवारी साधनको गति'],
  ['Altimeter', 'अल्टिमिटर', 'Altitude above sea level', 'समुद्री सतहबाट उचाइ'],
  ['Hydrometer', 'हाइड्रोमिटर', 'Specific gravity of liquids', 'तरल पदार्थको विशिष्ट गुरुत्व'],
  ['Rain Gauge', 'वर्षामापक यन्त्र', 'Amount of rainfall', 'वर्षाको मात्रा'],
  ['Galvanometer', 'ग्याल्भानोमिटर', 'Small electric currents', 'सूक्ष्म विद्युत प्रवाह'],
  ['Periscope', 'पेरिस्कोप', 'Objects above line of sight (e.g., submarine)', 'पनडुब्बीबाट बाहिरी दृश्य'],
];

// International Orgs [abbr, nameEn, nameNe, hqEn, hqNe]
const INTL_ORGS: Array<[string, string, string, string, string]> = [
  ['UN', 'United Nations', 'संयुक्त राष्ट्र संघ', 'New York, USA', 'न्युयोर्क, अमेरिका'],
  ['WHO', 'World Health Organization', 'विश्व स्वास्थ्य संगठन', 'Geneva, Switzerland', 'जेनेभा, स्विट्जरल्याण्ड'],
  ['UNESCO', 'UN Educational, Scientific & Cultural Organization', 'युनेस्को', 'Paris, France', 'पेरिस, फ्रान्स'],
  ['UNICEF', 'UN Children’s Fund', 'युनिसेफ', 'New York, USA', 'न्युयोर्क, अमेरिका'],
  ['IMF', 'International Monetary Fund', 'अन्तर्राष्ट्रिय मुद्रा कोष', 'Washington, D.C., USA', 'वाशिंगटन डि.सी., अमेरिका'],
  ['World Bank', 'World Bank Group', 'विश्व बैंक', 'Washington, D.C., USA', 'वाशिंगटन डि.सी., अमेरिका'],
  ['WTO', 'World Trade Organization', 'विश्व व्यापार संगठन', 'Geneva, Switzerland', 'जेनेभा, स्विट्जरल्याण्ड'],
  ['ILO', 'International Labour Organization', 'अन्तर्राष्ट्रिय श्रम संगठन', 'Geneva, Switzerland', 'जेनेभा, स्विट्जरल्याण्ड'],
  ['FAO', 'Food and Agriculture Organization', 'खाद्य तथा कृषि संगठन', 'Rome, Italy', 'रोम, इटाली'],
  ['ICJ', 'International Court of Justice', 'अन्तर्राष्ट्रिय न्यायालय', 'The Hague, Netherlands', 'हेग, नेदरल्याण्ड्स'],
  ['SAARC', 'South Asian Association for Regional Cooperation', 'सार्क (SAARC)', 'Kathmandu, Nepal', 'काठमाडौँ, नेपाल'],
  ['BIMSTEC', 'Bay of Bengal Initiative', 'बिम्स्टेक (BIMSTEC)', 'Dhaka, Bangladesh', 'ढाका, बंगलादेश'],
  ['ADB', 'Asian Development Bank', 'एसियाली विकास बैंक', 'Manila, Philippines', 'मनिला, फिलिपिन्स'],
  ['WHO / Red Cross', 'International Committee of the Red Cross', 'रेडक्रस (ICRC)', 'Geneva, Switzerland', 'जेनेभा, स्विट्जरल्याण्ड'],
  ['Interpol', 'International Criminal Police Organization', 'इन्टरपोल', 'Lyon, France', 'लियोन, फ्रान्स'],
  ['NATO', 'North Atlantic Treaty Organization', 'नाटो (NATO)', 'Brussels, Belgium', 'ब्रसेल्स, बेल्जियम'],
  ['ASEAN', 'Association of Southeast Asian Nations', 'आसियान (ASEAN)', 'Jakarta, Indonesia', 'जकार्ता, इन्डोनेसिया'],
  ['OPEC', 'Organization of the Petroleum Exporting Countries', 'ओपेक (OPEC)', 'Vienna, Austria', 'भियना, अष्ट्रिया'],
  ['IAEA', 'International Atomic Energy Agency', 'अन्तर्राष्ट्रिय परमाणु ऊर्जा एजेन्सी', 'Vienna, Austria', 'भियना, अष्ट्रिया'],
  ['UNEP', 'UN Environment Programme', 'संयुक्त राष्ट्र वातावरण कार्यक्रम', 'Nairobi, Kenya', 'नैरोबी, केन्या'],
  ['ICAO', 'International Civil Aviation Organization', 'अन्तर्राष्ट्रिय नागरिक उड्डयन संगठन', 'Montreal, Canada', 'मोन्ट्रियल, क्यानडा'],
  ['UPU', 'Universal Postal Union', 'विश्व हुलाक संघ', 'Bern, Switzerland', 'बर्न, स्विट्जरल्याण्ड'],
];

// Vitamins [vitEn, vitNe, benefitEn, benefitNe, deficiencyEn, deficiencyNe]
const VITAMINS: Array<[string, string, string, string, string, string]> = [
  ['Vitamin A', 'भिटामिन A', 'Retinol — vision & skin', 'दृष्टि र छालाको स्वास्थ्य', 'Night blindness', 'रतन्धो'],
  ['Vitamin B1', 'भिटामिन B1', 'Thiamine — nerve energy', 'स्नायु तथा ऊर्जा', 'Beriberi', 'बेरीबेरी'],
  ['Vitamin B3', 'भिटामिन B3', 'Niacin — metabolism', 'पाचन र छाला', 'Pellagra', 'पेलाग्रा'],
  ['Vitamin B12', 'भिटामिन B12', 'Cobalamin — red blood cells', 'रातो रक्तकोष निर्माण', 'Pernicious anemia', 'रक्तअल्पता'],
  ['Vitamin C', 'भिटामिन C', 'Ascorbic acid — immunity & gums', 'रोग प्रतिरोधी क्षमता र गिजा', 'Scurvy', 'स्कर्भी'],
  ['Vitamin D', 'भिटामिन D', 'Calciferol — bone calcium', 'हाडको मजबुती', 'Rickets', 'रिकेट्स'],
  ['Vitamin E', 'भिटामिन E', 'Tocopherol — antioxidant', 'एन्टिअक्सिडेन्ट', 'Muscle/nerve weakness', 'स्नायु तथा मांसपेशी कमजोरी'],
  ['Vitamin K', 'भिटामिन K', 'Phylloquinone — blood clotting', 'रगत जम्न सहयोग', 'Excessive bleeding / impaired clotting', 'रगत नजम्ने समस्या'],
];

// Nepal Constitutional / Governance Facts [qEn, qNe, ansEn, ansNe, expEn, expNe]
const CONST_FACTS: Array<[string, string, string, string, string, string]> = [
  ['When was the current Constitution of Nepal promulgated?', 'नेपालको वर्तमान संविधान कहिले जारी भएको हो?', '20 September 2015 (3 Ashoj 2072)', '२०७२ असोज ३ (२० सेप्टेम्बर २०१५)', 'Promulgated by the Constituent Assembly on 3 Ashoj 2072 BS.', 'नेपालको संविधान २०७२ असोज ३ मा संविधानसभाबाट जारी भएको हो।'],
  ['How many Parts (Bhag) are in the Constitution of Nepal 2072?', 'नेपालको संविधान २०७२ मा कति भाग छन्?', '35 Parts', '३५ भाग', 'The Constitution has 35 Parts, 308 Articles, and 9 Schedules.', 'संविधानमा ३५ भाग, ३०८ धारा र ९ अनुसूची छन्।'],
  ['How many Articles (Dhara) are in the Constitution of Nepal 2072?', 'नेपालको संविधान २०७२ मा कति धारा छन्?', '308 Articles', '३०८ धारा', 'There are 308 Articles organized across 35 Parts.', 'नेपालको संविधानमा ३०८ धारा छन्।'],
  ['How many Schedules (Anusuchi) are in the Constitution of Nepal 2072?', 'नेपालको संविधान २०७२ मा कति अनुसूची छन्?', '9 Schedules', '९ अनुसूची', 'The 9 Schedules cover flag, anthem, provinces, and powers.', 'संविधानमा ९ अनुसूची छन्।'],
  ['How many members are in Nepal’s House of Representatives?', 'नेपालको प्रतिनिधिसभामा कति सदस्य हुन्छन्?', '275 members', '२७५ सदस्य', '165 FPTP + 110 Proportional Representation = 275.', 'प्रत्यक्ष १६५ र समानुपातिक ११० गरी २७५ सदस्य हुन्छन्।'],
  ['How many members are in Nepal’s National Assembly?', 'नेपालको राष्ट्रियसभामा कति सदस्य हुन्छन्?', '59 members', '५९ सदस्य', '8 from each of 7 provinces (56) + 3 nominated by President = 59.', '७ प्रदेशबाट ८ का दरले ५६ र राष्ट्रपतिबाट ३ मनोनित गरी ५९।'],
  ['Who wrote Nepal’s national anthem “Sayaun Thunga Phoolka”?', 'नेपालको राष्ट्रिय गानका रचनाकार को हुन्?', 'Byakul Maila (Pradip Kumar Rai)', 'व्याकुल माइला (प्रदीपकुमार राई)', 'Music composed by Amber Gurung; lyrics by Byakul Maila.', 'शब्द व्याकुल माइला र संगीत अम्बर गुरुङको हो।'],
  ['Who composed the music of Nepal’s national anthem?', 'नेपालको राष्ट्रिय गानका संगीतकार को हुन्?', 'Amber Gurung', 'अम्बर गुरुङ', 'Amber Gurung composed the tune adopted in 2007.', 'अम्बर गुरुङले संगीत भरेका हुन्।'],
  ['What is the national flower of Nepal?', 'नेपालको राष्ट्रिय फूल कुन हो?', 'Rhododendron (Lali Gurans)', 'लालीगुराँस', 'Lali Gurans blooms widely across Nepal’s hills.', 'लालीगुराँस नेपालको राष्ट्रिय फूल हो।'],
  ['What is the national bird of Nepal?', 'नेपालको राष्ट्रिय पंक्षी कुन हो?', 'Himalayan Monal (Danphe)', 'डाँफे', 'The colorful Danphe represents Nepal’s Himalayan fauna.', 'डाँफे नेपालको राष्ट्रिय पंक्षी हो।'],
  ['What is the national animal of Nepal?', 'नेपालको राष्ट्रिय जनावर कुन हो?', 'Cow', 'गाई', 'Protected under Schedule and constitutional heritage symbols.', 'गाई नेपालको राष्ट्रिय जनावर हो।'],
  ['What is the national color of Nepal?', 'नेपालको राष्ट्रिय रङ्ग कुन हो?', 'Crimson (Simrik)', 'सिम्रिक (रातो)', 'Crimson red is a traditional auspicious color in Nepal.', 'सिम्रिक नेपालको राष्ट्रिय रङ्ग हो।'],
  ['How many metropolitan cities exist in Nepal?', 'नेपालमा कति वटा महानगरपालिका छन्?', '6', '६', 'Kathmandu, Lalitpur, Pokhara, Bharatpur, Birgunj, Biratnagar.', 'नेपालमा ६ महानगरपालिका छन्।'],
  ['How many sub-metropolitan cities exist in Nepal?', 'नेपालमा कति वटा उपमहानगरपालिका छन्?', '11', '११', 'There are 11 sub-metropolitan cities across Nepal.', 'नेपालमा ११ उपमहानगरपालिका छन्।'],
  ['What is the total number of rural municipalities (Gaunpalika) in Nepal?', 'नेपालमा कति वटा गाउँपालिका छन्?', '460', '४६०', '6 Metro + 11 Sub-metro + 276 Municipalities + 460 Rural = 753.', 'नेपालमा ४६० गाउँपालिका र २९३ नगरपालिका छन्।'],
  ['What is the total number of urban municipalities (Nagarpalika) incl. metro/sub-metro?', 'नेपालमा जम्मा नगरपालिका (महानगर/उपमहानगर सहित) कति छन्?', '293', '२९३', '6 + 11 + 276 = 293 urban municipalities.', '६ महानगर + ११ उपमहानगर + २७६ नगरपालिका = २९३।'],
];

const CONST_DISTRACTORS = [
  '1990', '2007', '2019', '25 Parts', '40 Parts', '280 Articles', '315 Articles', '7 Schedules', '11 Schedules',
  '240 members', '305 members', '45 members', '65 members', 'Laxmi Prasad Devkota', 'Narayan Gopal',
  'Madhav Prasad Ghimire', 'Lotus', 'Marigold', 'Peacock', 'Pigeon', 'Tiger', 'One-horned Rhino',
  'Blue', 'Green', '4', '8', '9', '13', '420', '480', '275', '310',
].map((s) => ({ en: s, ne: toNeDigits(s) }));

function buildGeneratedGK(): GeneratedQuestion[] {
  const rng = mulberry32(20720603);
  const out: GeneratedQuestion[] = [];
  let seq = 1;
  const push = (
    subtopic: string,
    chapterId: string,
    qEn: string,
    qNe: string,
    opts: ReturnType<typeof pickFour>,
    expEn: string,
    expNe: string,
    diff: GeneratedDifficulty = 'Easy'
  ) => {
    out.push({
      id: `gk_g_${String(seq++).padStart(4, '0')}`,
      category: 'gk',
      subtopic,
      questionEn: qEn,
      questionNe: qNe,
      optionsEn: opts.optsEn,
      optionsNe: opts.optsNe,
      correctIndex: opts.correctIndex,
      explanationEn: expEn,
      explanationNe: expNe,
      topicId: `${chapterId}_t${(seq % 2) + 1}`,
      chapterId,
      difficulty: diff,
      marks: 2,
      isDemo: true,
    });
  };

  const provPool = PROVINCES.map((p) => ({ en: p.en, ne: p.ne }));
  const capPool = PROVINCES.map((p) => ({ en: p.capitalEn, ne: p.capitalNe }));

  // 1. Provinces (21 questions)
  for (const p of PROVINCES) {
    push(
      'Nepal Provinces', 'gk_01',
      `What is the capital of ${p.en}?`,
      `${p.ne} को राजधानी कुन हो?`,
      pickFour({ en: p.capitalEn, ne: p.capitalNe }, capPool, rng),
      `${p.capitalEn} is the designated capital of ${p.en}.`,
      `${p.ne} को राजधानी ${p.capitalNe} हो।`,
      'Easy'
    );
    push(
      'Nepal Provinces', 'gk_01',
      `${p.capitalEn} is the capital of which province of Nepal?`,
      `${p.capitalNe} नेपालको कुन प्रदेशको राजधानी हो?`,
      pickFour({ en: p.en, ne: p.ne }, provPool, rng),
      `${p.capitalEn} serves as the capital of ${p.en}.`,
      `${p.capitalNe} ${p.ne} को राजधानी हो।`,
      'Easy'
    );
    push(
      'Nepal Provinces', 'gk_01',
      `How many districts are there in ${p.en}?`,
      `${p.ne} मा जम्मा कति वटा जिल्ला छन्?`,
      pickFourNumeric(p.count, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], rng),
      `${p.en} comprises ${p.count} districts.`,
      `${p.ne} मा ${toNeDigits(p.count)} जिल्ला छन्।`,
      'Medium'
    );
  }

  // 2. All 77 Districts → Province (154 questions: forward + reverse per district)
  const provMap = new Map(PROVINCES.map((p) => [p.id, p]));
  for (const [dEn, dNe, pId] of DISTRICTS_77) {
    const prov = provMap.get(pId)!;
    push(
      'Districts of Nepal', 'gk_01',
      `Which province does ${dEn} district belong to?`,
      `${dEn} (${dNe}) जिल्ला नेपालको कुन प्रदेशमा पर्दछ?`,
      pickFour({ en: prov.en, ne: prov.ne }, provPool, rng),
      `${dEn} is one of the ${prov.count} districts of ${prov.en}.`,
      `${dNe} जिल्ला ${prov.ne} अन्तर्गत पर्दछ।`,
      'Medium'
    );
    const otherDistricts = DISTRICTS_77.filter((d) => d[2] !== pId).map((d) => ({ en: d[0], ne: d[1] }));
    push(
      'Districts of Nepal', 'gk_01',
      `Which of the following districts is located in ${prov.en}?`,
      `तलका मध्ये कुन जिल्ला ${prov.ne} मा पर्दछ?`,
      pickFour({ en: dEn, ne: dNe }, otherDistricts, rng),
      `${dEn} is located in ${prov.en}.`,
      `${dNe} जिल्ला ${prov.ne} मा अवस्थित छ।`,
      'Medium'
    );
  }

  // 3. World Countries: Capital, Reverse Capital, Continent, Currency (400 questions)
  const allCapitals = COUNTRIES.map((c) => ({ en: c[2], ne: c[3] }));
  const allCountries = COUNTRIES.map((c) => ({ en: c[0], ne: c[1] }));
  const allContinents = [
    { en: 'Asia', ne: 'एसिया' }, { en: 'Europe', ne: 'युरोप' },
    { en: 'Africa', ne: 'अफ्रिका' }, { en: 'North America', ne: 'उत्तर अमेरिका' },
    { en: 'South America', ne: 'दक्षिण अमेरिका' }, { en: 'Oceania', ne: 'ओसियानिया' },
    { en: 'Antarctica', ne: 'अन्टार्कटिका' },
  ];
  const allCurrencies = Array.from(new Map(COUNTRIES.map((c) => [c[6], { en: c[6], ne: c[7] }])).values());

  for (const [cEn, cNe, capEn, capNe, contEn, contNe, curEn, curNe] of COUNTRIES) {
    push(
      'World Capitals', 'gk_02',
      `What is the capital city of ${cEn}?`,
      `${cNe} को राजधानी कुन शहर हो?`,
      pickFour({ en: capEn, ne: capNe }, allCapitals, rng),
      `${capEn} is the capital of ${cEn}.`,
      `${cNe} को राजधानी ${capNe} हो।`,
      'Easy'
    );
    push(
      'World Capitals', 'gk_02',
      `${capEn} is the capital of which country?`,
      `${capNe} कुन देशको राजधानी हो?`,
      pickFour({ en: cEn, ne: cNe }, allCountries, rng),
      `${capEn} is the capital city of ${cEn}.`,
      `${capNe} ${cNe} को राजधानी शहर हो।`,
      'Easy'
    );
    push(
      'World Geography', 'gk_02',
      `Which continent is ${cEn} primarily located in?`,
      `${cNe} मुख्यतया कुन महादेशमा अवस्थित छ?`,
      pickFour({ en: contEn, ne: contNe }, allContinents, rng),
      `${cEn} is located in ${contEn}.`,
      `${cNe} ${contNe} महादेशमा पर्दछ।`,
      'Easy'
    );
    push(
      'World Currencies', 'gk_02',
      `What is the official currency of ${cEn}?`,
      `${cNe} को आधिकारिक मुद्रा कुन हो?`,
      pickFour({ en: curEn, ne: curNe }, allCurrencies, rng),
      `The official currency of ${cEn} is ${curEn}.`,
      `${cNe} को मुद्रा ${curNe} हो।`,
      'Medium'
    );
  }

  // 4. Elements (123 questions: symbol->name, name->symbol, atomic number)
  const elemNames = ELEMENTS.map((e) => ({ en: e[1], ne: e[2] }));
  const elemSyms = ELEMENTS.map((e) => ({ en: e[0], ne: e[0] }));
  for (const [sym, en, ne, z] of ELEMENTS) {
    push(
      'Science & Chemistry', 'gk_03',
      `Which chemical element has the symbol "${sym}"?`,
      `रासायनिक संकेत "${sym}" कुन तत्वको हो?`,
      pickFour({ en, ne }, elemNames, rng),
      `The symbol ${sym} stands for ${en} (atomic number ${z}).`,
      `${sym} ले ${ne} (परमाणु संख्या ${toNeDigits(z)}) लाई जनाउँछ।`,
      'Easy'
    );
    push(
      'Science & Chemistry', 'gk_03',
      `What is the chemical symbol for ${en}?`,
      `${ne} को रासायनिक संकेत के हो?`,
      pickFour({ en: sym, ne: sym }, elemSyms, rng),
      `${en} has the chemical symbol ${sym}.`,
      `${ne} को रासायनिक संकेत ${sym} हो।`,
      'Easy'
    );
    push(
      'Science & Chemistry', 'gk_03',
      `What is the atomic number of ${en} (${sym})?`,
      `${ne} (${sym}) को परमाणु संख्या कति हो?`,
      pickFourNumeric(z, [z - 3, z - 2, z - 1, z + 1, z + 2, z + 3, z + 4, z + 5].filter((n) => n > 0), rng),
      `${en} has atomic number ${z}.`,
      `${ne} को परमाणु संख्या ${toNeDigits(z)} हो।`,
      'Medium'
    );
  }

  // 5. SI Units (44 questions)
  const unitPool = SI_UNITS.map((u) => ({ en: u[2], ne: u[3] }));
  const qtyPool = SI_UNITS.map((u) => ({ en: u[0], ne: u[1] }));
  for (const [qEn, qNe, uEn, uNe] of SI_UNITS) {
    push(
      'Physics & SI Units', 'gk_03',
      `What is the SI unit of ${qEn}?`,
      `${qNe} को SI एकाइ के हो?`,
      pickFour({ en: uEn, ne: uNe }, unitPool, rng),
      `${uEn} is the SI unit used to measure ${qEn.toLowerCase()}.`,
      `${qNe} को SI एकाइ ${uNe} हो।`,
      'Easy'
    );
    push(
      'Physics & SI Units', 'gk_03',
      `Which physical quantity is measured in ${uEn}?`,
      `${uNe} कुन भौतिक परिमाणको एकाइ हो?`,
      pickFour({ en: qEn, ne: qNe }, qtyPool, rng),
      `${uEn} measures ${qEn}.`,
      `${uNe} बाट ${qNe} नापिन्छ।`,
      'Medium'
    );
  }

  // 6. Nepal Peaks (36 questions)
  const peakPool = NEPAL_PEAKS.map((p) => ({ en: p[0], ne: p[1] }));
  const distNamePool = DISTRICTS_77.map((d) => ({ en: d[0], ne: d[1] }));
  for (const [pEn, pNe, h, dEn, dNe] of NEPAL_PEAKS) {
    push(
      'Nepal Geography', 'gk_01',
      `What is the elevation of ${pEn}?`,
      `${pNe} को उचाइ कति मिटर छ?`,
      pickFourNumeric(h, [h - 120, h - 45, h + 38, h + 95, h - 210, h + 160].map((v) => Math.round(v * 100) / 100), rng, (n) => `${n} m`, (n) => `${toNeDigits(n)} मिटर`),
      `${pEn} rises to ${h} meters.`,
      `${pNe} को उचाइ ${toNeDigits(h)} मिटर छ।`,
      'Hard'
    );
    push(
      'Nepal Geography', 'gk_01',
      `In which district(s) of Nepal is ${pEn} located?`,
      `${pNe} नेपालको कुन जिल्लामा अवस्थित छ?`,
      pickFour({ en: dEn, ne: dNe }, distNamePool, rng),
      `${pEn} is located in ${dEn}.`,
      `${pNe} ${dNe} मा पर्दछ।`,
      'Medium'
    );
  }
  // Extra reverse heights for top peaks
  for (const [pEn, pNe, h] of NEPAL_PEAKS.slice(0, 12)) {
    push(
      'Nepal Geography', 'gk_01',
      `Which mountain in Nepal has an elevation of ${h} m?`,
      `${toNeDigits(h)} मिटर उचाइ भएको नेपालको हिमाल कुन हो?`,
      pickFour({ en: pEn, ne: pNe }, peakPool, rng),
      `${pEn} stands at ${h} m.`,
      `${toNeDigits(h)} मिटर उचाइ भएको हिमाल ${pNe} हो।`,
      'Hard'
    );
  }

  // 7. National Parks (24 questions)
  const parkLocPool = NATIONAL_PARKS.map((p) => ({ en: p[2], ne: p[3] }));
  const parkNamePool = NATIONAL_PARKS.map((p) => ({ en: p[0], ne: p[1] }));
  for (const [nEn, nNe, lEn, lNe] of NATIONAL_PARKS) {
    push(
      'Protected Areas', 'gk_01',
      `Where is ${nEn} primarily located?`,
      `${nNe} मुख्यतया कुन जिल्लामा पर्दछ?`,
      pickFour({ en: lEn, ne: lNe }, parkLocPool, rng),
      `${nEn} is situated in ${lEn}.`,
      `${nNe} ${lNe} मा अवस्थित छ।`,
      'Medium'
    );
    push(
      'Protected Areas', 'gk_01',
      `Which national park is located in ${lEn}?`,
      `${lNe} मा अवस्थित राष्ट्रिय निकुञ्ज कुन हो?`,
      pickFour({ en: nEn, ne: nNe }, parkNamePool, rng),
      `${nEn} covers ${lEn}.`,
      `${lNe} मा ${nNe} पर्दछ।`,
      'Medium'
    );
  }

  // 8. Nepal Lakes (36 questions)
  const lakeNamePool = NEPAL_LAKES.map((l) => ({ en: l[0], ne: l[1] }));
  const lakeDistPool = NEPAL_LAKES.map((l) => ({ en: l[2], ne: l[3] }));
  for (const [lEn, lNe, dEn, dNe] of NEPAL_LAKES) {
    push(
      'Nepal Lakes', 'gk_01',
      `In which district is ${lEn} located?`,
      `${lNe} कुन जिल्लामा अवस्थित छ?`,
      pickFour({ en: dEn, ne: dNe }, lakeDistPool, rng),
      `${lEn} is located in ${dEn} district.`,
      `${lNe} ${dNe} जिल्लामा पर्दछ।`,
      'Medium'
    );
    push(
      'Nepal Lakes', 'gk_01',
      `Which of the following lakes lies in ${dEn}?`,
      `तलका मध्ये कुन ताल ${dNe} जिल्लामा पर्दछ?`,
      pickFour({ en: lEn, ne: lNe }, lakeNamePool, rng),
      `${lEn} is situated in ${dEn}.`,
      `${lNe} ${dNe} मा पर्दछ।`,
      'Medium'
    );
  }

  // 9. Scientific Instruments (36 questions)
  const instNamePool = INSTRUMENTS.map((i) => ({ en: i[0], ne: i[1] }));
  const instMeasPool = INSTRUMENTS.map((i) => ({ en: i[2], ne: i[3] }));
  for (const [nEn, nNe, mEn, mNe] of INSTRUMENTS) {
    push(
      'Science & Tech', 'gk_03',
      `What is a ${nEn} used to measure/observe?`,
      `${nNe} के नाप्न/हेर्न प्रयोग गरिन्छ?`,
      pickFour({ en: mEn, ne: mNe }, instMeasPool, rng),
      `A ${nEn} is used for ${mEn.toLowerCase()}.`,
      `${nNe} ${mNe} नाप्न/हेर्न प्रयोग हुन्छ।`,
      'Easy'
    );
    push(
      'Science & Tech', 'gk_03',
      `Which instrument is used to measure/observe ${mEn.toLowerCase()}?`,
      `${mNe} नाप्न/हेर्न कुन यन्त्र प्रयोग गरिन्छ?`,
      pickFour({ en: nEn, ne: nNe }, instNamePool, rng),
      `${nEn} measures/observes ${mEn.toLowerCase()}.`,
      `${mNe} का लागि ${nNe} प्रयोग गरिन्छ।`,
      'Easy'
    );
  }

  // 10. International Organizations (44 questions)
  const hqPool = INTL_ORGS.map((o) => ({ en: o[3], ne: o[4] }));
  const orgPool = INTL_ORGS.map((o) => ({ en: o[0], ne: o[2] }));
  for (const [abbr, nEn, nNe, hqEn, hqNe] of INTL_ORGS) {
    push(
      'International Orgs', 'gk_02',
      `Where is the headquarters of ${nEn} (${abbr})?`,
      `${nNe} को मुख्यालय कहाँ रहेको छ?`,
      pickFour({ en: hqEn, ne: hqNe }, hqPool, rng),
      `${abbr} is headquartered in ${hqEn}.`,
      `${nNe} को मुख्यालय ${hqNe} मा छ।`,
      'Easy'
    );
    push(
      'International Orgs', 'gk_02',
      `Which organization has its headquarters in ${hqEn}?`,
      `तलका मध्ये कुन संस्थाको मुख्यालय ${hqNe} मा छ?`,
      pickFour({ en: abbr, ne: nNe }, orgPool, rng),
      `${nEn} (${abbr}) is based in ${hqEn}.`,
      `${hqNe} मा ${nNe} को मुख्यालय छ।`,
      'Medium'
    );
  }

  // 11. Vitamins (16 questions)
  const defPool = VITAMINS.map((v) => ({ en: v[4], ne: v[5] }));
  const vitPool = VITAMINS.map((v) => ({ en: v[0], ne: v[1] }));
  for (const [vEn, vNe, bEn, bNe, dEn, dNe] of VITAMINS) {
    push(
      'Health & Biology', 'gk_03',
      `Deficiency of ${vEn} primarily causes:`,
      `${vNe} को कमीले मुख्यतया कुन रोग/समस्या हुन्छ?`,
      pickFour({ en: dEn, ne: dNe }, defPool, rng),
      `${vEn} (${bEn}) deficiency causes ${dEn.toLowerCase()}.`,
      `${vNe} (${bNe}) को कमीले ${dNe} हुन्छ।`,
      'Easy'
    );
    push(
      'Health & Biology', 'gk_03',
      `${dEn} is mainly caused by a deficiency of which vitamin?`,
      `${dNe} मुख्यतया कुन भिटामिनको कमीले हुन्छ?`,
      pickFour({ en: vEn, ne: vNe }, vitPool, rng),
      `Lack of ${vEn} leads to ${dEn.toLowerCase()}.`,
      `${dNe} ${vNe} को कमीले हुन्छ।`,
      'Easy'
    );
  }

  // 12. Constitution & National Symbols (16 questions)
  for (const [qEn, qNe, aEn, aNe, eEn, eNe] of CONST_FACTS) {
    push(
      'Constitution & Nepal', 'gk_02',
      qEn, qNe,
      pickFour({ en: aEn, ne: aNe }, CONST_DISTRACTORS, rng),
      eEn, eNe, 'Easy'
    );
  }

  // 13. Top up with verified mathematical/scientific/calendar/Nepal-number GK facts to exceed 1,050 unique questions
  const nepaliCalendarFacts: Array<[string, string, string, string]> = [
    ['Baisakh', 'बैशाख', '1st', 'पहिलो'], ['Jestha', 'जेठ', '2nd', 'दोस्रो'], ['Asar', 'असार', '3rd', 'तेस्रो'],
    ['Shrawan', 'साउन', '4th', 'चौथो'], ['Bhadra', 'भदौ', '5th', 'पाँचौं'], ['Ashoj', 'असोज', '6th', 'छैटौं'],
    ['Kartik', 'कार्तिक', '7th', 'सातौं'], ['Mangsir', 'मंसिर', '8th', 'आठौं'], ['Poush', 'पुस', '9th', 'नवौं'],
    ['Magh', 'माघ', '10th', 'दशौं'], ['Falgun', 'फागुन', '11th', 'एघारौं'], ['Chaitra', 'चैत', '12th', 'बाह्रौं'],
  ];
  const monthPool = nepaliCalendarFacts.map((m) => ({ en: m[0], ne: m[1] }));
  const ordPool = nepaliCalendarFacts.map((m) => ({ en: m[2], ne: m[3] }));
  for (const [mEn, mNe, oEn, oNe] of nepaliCalendarFacts) {
    push(
      'Nepali Calendar', 'gk_02',
      `Which position is ${mEn} in the Bikram Sambat calendar?`,
      `विक्रम संवत पात्रोमा ${mNe} कतिऔं महिना हो?`,
      pickFour({ en: oEn, ne: oNe }, ordPool, rng),
      `${mEn} is the ${oEn} month of the Bikram Sambat year.`,
      `${mNe} विक्रम संवतको ${oNe} महिना हो।`,
      'Easy'
    );
    push(
      'Nepali Calendar', 'gk_02',
      `Which is the ${oEn} month of the Bikram Sambat calendar?`,
      `विक्रम संवतको ${oNe} महिना कुन हो?`,
      pickFour({ en: mEn, ne: mNe }, monthPool, rng),
      `The ${oEn} Bikram Sambat month is ${mEn}.`,
      `विक्रम संवतको ${oNe} महिना ${mNe} हो।`,
      'Easy'
    );
  }

  // Country population / capital letter / district HQ verification: add verified Country -> Language/Capital-count? No — let's use exact Province+District pairing ("Does X belong to Y?") and exact Nepal Geography/General Math/Unit Conversion facts so we stay 100% factually bulletproof!
  const unitsConv: Array<[string, string, number, string, string]> = [
    ['kilometers', 'किलोमिटर', 1000, 'meters', 'मिटर'],
    ['meters', 'मिटर', 100, 'centimeters', 'सेन्टिमिटर'],
    ['centimeters', 'सेन्टिमिटर', 10, 'millimeters', 'मिलिमिटर'],
    ['kilograms', 'किलोग्राम', 1000, 'grams', 'ग्राम'],
    ['hours', 'घण्टा', 60, 'minutes', 'मिनेट'],
    ['minutes', 'मिनेट', 60, 'seconds', 'सेकेन्ड'],
    ['days', 'दिन', 24, 'hours', 'घण्टा'],
    ['weeks', 'हप्ता', 7, 'days', 'दिन'],
  ];
  for (const [fromEn, fromNe, factor, toEn, toNe] of unitsConv) {
    for (let k = 2; k <= 12; k++) {
      if (out.length >= 1060) break;
      const ans = k * factor;
      push(
        'Measurement & Science', 'gk_03',
        `How many ${toEn} are equal to ${k} ${fromEn}?`,
        `${toNeDigits(k)} ${fromNe} मा कति ${toNe} हुन्छन्?`,
        pickFourNumeric(ans, [ans - factor, ans + factor, Math.round(ans * 1.5), ans + Math.round(factor / 2), ans * 2], rng),
        `1 ${fromEn.replace(/s$/, '')} = ${factor} ${toEn}; therefore ${k} × ${factor} = ${ans} ${toEn}.`,
        `${toNeDigits(k)} × ${toNeDigits(factor)} = ${toNeDigits(ans)} ${toNe}।`,
        'Easy'
      );
    }
  }

  return out;
}

// ======================= VERIFIED ALGORITHMIC IQ DATASETS =======================

function buildGeneratedIQ(): GeneratedQuestion[] {
  const rng = mulberry32(20831221);
  const out: GeneratedQuestion[] = [];
  let seq = 1;
  const push = (
    subtopic: string,
    chapterId: string,
    qEn: string,
    qNe: string,
    opts: ReturnType<typeof pickFour>,
    expEn: string,
    expNe: string,
    diff: GeneratedDifficulty = 'Easy'
  ) => {
    out.push({
      id: `iq_g_${String(seq++).padStart(4, '0')}`,
      category: 'iq',
      subtopic,
      questionEn: qEn,
      questionNe: qNe,
      optionsEn: opts.optsEn,
      optionsNe: opts.optsNe,
      correctIndex: opts.correctIndex,
      explanationEn: expEn,
      explanationNe: expNe,
      topicId: `${chapterId}_t${(seq % 2) + 1}`,
      chapterId,
      difficulty: diff,
      marks: 2,
      isDemo: true,
    });
  };

  // 1. Arithmetic Progression (130 questions)
  for (let i = 0; i < 130; i++) {
    const start = 2 + (i % 26) * 2;
    const step = 3 + Math.floor(i / 26) * 2 + (i % 3);
    const s = [start, start + step, start + 2 * step, start + 3 * step];
    const ans = start + 4 * step;
    push(
      'Number Series', 'iq_01',
      `Find the next number in the series: ${s.join(', ')}, ?`,
      `श्रृङ्खलाको अर्को संख्या पत्ता लगाउनुहोस्: ${s.map(toNeDigits).join(', ')}, ?`,
      pickFourNumeric(ans, [ans - step, ans + step, ans + 2, ans - 3, ans + 5], rng),
      `Constant difference of +${step}: ${s[3]} + ${step} = ${ans}.`,
      `प्रत्येक पदमा +${toNeDigits(step)} जोडिन्छ: ${toNeDigits(s[3])} + ${toNeDigits(step)} = ${toNeDigits(ans)}।`,
      'Easy'
    );
  }

  // 2. Decreasing Arithmetic Series (70 questions)
  for (let i = 0; i < 70; i++) {
    const step = 4 + (i % 9);
    const start = 120 + i * 3;
    const s = [start, start - step, start - 2 * step, start - 3 * step];
    const ans = start - 4 * step;
    push(
      'Number Series', 'iq_01',
      `Complete the decreasing series: ${s.join(', ')}, ?`,
      `घट्दो अनुक्रम पूरा गर्नुहोस्: ${s.map(toNeDigits).join(', ')}, ?`,
      pickFourNumeric(ans, [ans - step, ans + step, ans - 2, ans + 4, ans - 5], rng),
      `Subtract ${step} each time: ${s[3]} − ${step} = ${ans}.`,
      `प्रत्येक पटक ${toNeDigits(step)} घटाइन्छ: ${toNeDigits(s[3])} − ${toNeDigits(step)} = ${toNeDigits(ans)}।`,
      'Easy'
    );
  }

  // 3. Geometric / Multiplicative Series (60 questions)
  for (let i = 0; i < 60; i++) {
    const start = 1 + (i % 15);
    const r = 2 + Math.floor(i / 20); // 2, 3, or 4
    const s = [start, start * r, start * r * r, start * r * r * r];
    const ans = s[3] * r;
    push(
      'Geometric Series', 'iq_01',
      `Find the next term: ${s.join(', ')}, ?`,
      `अर्को पद पत्ता लगाउनुहोस्: ${s.map(toNeDigits).join(', ')}, ?`,
      pickFourNumeric(ans, [ans + s[0], ans - s[1], ans + s[1], Math.round(ans * 1.5), ans - s[0]], rng),
      `Each term is multiplied by ${r}: ${s[3]} × ${r} = ${ans}.`,
      `प्रत्येक पदलाई ${toNeDigits(r)} ले गुणन गरिन्छ: ${toNeDigits(s[3])} × ${toNeDigits(r)} = ${toNeDigits(ans)}।`,
      'Medium'
    );
  }

  // 4. Squares & Offset Squares (90 questions)
  for (let i = 0; i < 90; i++) {
    const offset = Math.floor(i / 18) - 2; // -2, -1, 0, +1, +2
    const n0 = 2 + (i % 18);
    const s = [0, 1, 2, 3].map((k) => (n0 + k) * (n0 + k) + offset);
    const ans = (n0 + 4) * (n0 + 4) + offset;
    const offStr = offset === 0 ? '' : offset > 0 ? ` + ${offset}` : ` − ${Math.abs(offset)}`;
    push(
      'Square Patterns', 'iq_01',
      `Identify the missing term: ${s.join(', ')}, ?`,
      `छुटेको पद पत्ता लगाउनुहोस्: ${s.map(toNeDigits).join(', ')}, ?`,
      pickFourNumeric(ans, [ans - 2, ans + 2, ans + (n0 + 4), ans - 5, ans + 7], rng),
      `Pattern is n²${offStr}: (${n0 + 4})²${offStr} = ${ans}.`,
      `नियम n²${toNeDigits(offStr)} अनुसार (${toNeDigits(n0 + 4)})²${toNeDigits(offStr)} = ${toNeDigits(ans)}।`,
      'Medium'
    );
  }

  // 5. Increasing Difference Series (80 questions)
  for (let i = 0; i < 80; i++) {
    const start = 1 + i;
    const d0 = 2 + (i % 5);
    const s = [start, start + d0, start + d0 + (d0 + 2), start + d0 + (d0 + 2) + (d0 + 4)];
    const nextDiff = d0 + 6;
    const ans = s[3] + nextDiff;
    push(
      'Difference Series', 'iq_01',
      `Find the next number: ${s.join(', ')}, ?`,
      `अर्को संख्या कुन हुन्छ: ${s.map(toNeDigits).join(', ')}, ?`,
      pickFourNumeric(ans, [ans - 2, ans + 2, ans - 4, ans + 4, ans + 6], rng),
      `Differences grow by +2 (${d0}, ${d0 + 2}, ${d0 + 4}, ${nextDiff}): ${s[3]} + ${nextDiff} = ${ans}.`,
      `अन्तर +२ ले बढ्छ (${toNeDigits(d0)}, ${toNeDigits(d0 + 2)}, ${toNeDigits(d0 + 4)}, ${toNeDigits(nextDiff)}): ${toNeDigits(ans)}।`,
      'Hard'
    );
  }

  // 6. Alphabetical Series & Coding (110 questions)
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < 70; i++) {
    const step = 1 + (i % 5);
    const start = i % 10;
    const letters = [0, 1, 2, 3].map((k) => alpha[(start + k * step) % 26]);
    const ans = alpha[(start + 4 * step) % 26];
    const pool = alpha.split('').map((c) => ({ en: c, ne: c }));
    push(
      'Letter Series', 'iq_01',
      `Find the next letter in the sequence: ${letters.join(', ')}, ?`,
      `अर्को अक्षर पत्ता लगाउनुहोस्: ${letters.join(', ')}, ?`,
      pickFour({ en: ans, ne: ans }, pool, rng),
      `Shift forward by +${step} in the alphabet to reach ${ans}.`,
      `वर्णक्रममा +${toNeDigits(step)} अगाडि बढ्दा ${ans} आउँछ।`,
      'Easy'
    );
  }
  const codeWords = ['NEPAL', 'BANK', 'EXAM', 'BOOK', 'MATH', 'RIVER', 'PEACE', 'WATER', 'EARTH', 'CLOUD', 'LION', 'BIRD', 'TREE', 'HOME', 'WORK', 'TIME', 'STAR', 'FIRE', 'GOLD', 'READ', 'RULE', 'TEST', 'HOPE', 'GOAL', 'MIND', 'NOTE', 'WORD', 'PLAN', 'PATH', 'TEAM', 'DUTY', 'CODE', 'FLAG', 'PEAK', 'LAKE', 'HILL', 'CITY', 'SEED', 'LEAF', 'MOON'];
  for (const w of codeWords) {
    const encoded = w.split('').map((c) => c.charCodeAt(0) - 64).join('-');
    const pool = [1, 2, 3, -1, -2].map((delta) => {
      const alt = w.split('').map((c, idx) => Math.max(1, (c.charCodeAt(0) - 64) + (idx % 2 === 0 ? delta : 0))).join('-');
      return { en: alt, ne: toNeDigits(alt) };
    });
    push(
      'Coding-Decoding', 'iq_02',
      `If A=1, B=2, ..., Z=26, how is "${w}" coded?`,
      `यदि A=१, B=२, ..., Z=२६ भए "${w}" को कोड के हुन्छ?`,
      pickFour({ en: encoded, ne: toNeDigits(encoded) }, pool, rng),
      `Each letter maps to its alphabetical position: ${w} = ${encoded}.`,
      `प्रत्येक अक्षरको वर्णक्रम स्थान अनुसार: ${w} = ${toNeDigits(encoded)}।`,
      'Medium'
    );
  }

  // 7. Percentages (100 questions)
  const pctList = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  for (let i = 0; i < 100; i++) {
    const p = pctList[i % pctList.length];
    const base = (2 + Math.floor(i / pctList.length)) * 40; // 80..440
    const ans = (p * base) / 100;
    push(
      'Percentages', 'iq_02',
      `What is ${p}% of ${base}?`,
      `${toNeDigits(base)} को ${toNeDigits(p)}% कति हुन्छ?`,
      pickFourNumeric(ans, [ans - 4, ans + 4, ans + 8, ans - 6, ans + 10, ans + 12].filter((n) => n > 0), rng),
      `(${p} / 100) × ${base} = ${ans}.`,
      `(${toNeDigits(p)} / १००) × ${toNeDigits(base)} = ${toNeDigits(ans)}।`,
      'Easy'
    );
  }

  // 8. Averages (80 questions)
  for (let i = 0; i < 80; i++) {
    const mid = 12 + i * 2;
    const d1 = 2 + (i % 7);
    const d2 = 4 + (i % 9);
    const nums = [mid - d1, mid, mid + d1 - d2, mid + d2]; // Sum = 4 * mid!
    push(
      'Averages', 'iq_02',
      `What is the average of ${nums.join(', ')}?`,
      `${nums.map(toNeDigits).join(', ')} को औसत कति हुन्छ?`,
      pickFourNumeric(mid, [mid - 2, mid + 2, mid - 3, mid + 4, mid + 5], rng),
      `Sum = ${4 * mid}; divide by 4 → ${mid}.`,
      `जम्मा योग = ${toNeDigits(4 * mid)}; ४ ले भाग गर्दा = ${toNeDigits(mid)}।`,
      'Easy'
    );
  }

  // 9. Unit Cost / Ratio & Proportion (80 questions)
  for (let i = 0; i < 80; i++) {
    const qty1 = 2 + (i % 6);
    const unitPrice = 5 + (i % 15) * 5;
    const qty2 = qty1 + 2 + (i % 5);
    const total1 = qty1 * unitPrice;
    const ans = qty2 * unitPrice;
    push(
      'Ratio & Proportion', 'iq_02',
      `If ${qty1} notebooks cost Rs. ${total1}, what do ${qty2} notebooks cost?`,
      `यदि ${toNeDigits(qty1)} कापीको रु ${toNeDigits(total1)} पर्छ भने ${toNeDigits(qty2)} कापीको कति पर्छ?`,
      pickFourNumeric(ans, [ans - unitPrice, ans + unitPrice, ans + 10, ans - 15, ans + 25].filter((n) => n > 0), rng, (n) => `Rs. ${n}`, (n) => `रु ${toNeDigits(n)}`),
      `Each notebook costs Rs. ${unitPrice}. ${qty2} × ${unitPrice} = Rs. ${ans}.`,
      `प्रति कापी रु ${toNeDigits(unitPrice)}। ${toNeDigits(qty2)} × ${toNeDigits(unitPrice)} = रु ${toNeDigits(ans)}।`,
      'Easy'
    );
  }

  // 10. Simple Interest (80 questions)
  for (let i = 0; i < 80; i++) {
    const p = (1 + (i % 10)) * 1000;
    const r = 4 + (i % 8);
    const t = 1 + Math.floor(i / 20); // 1..4 years
    const ans = (p * r * t) / 100;
    push(
      'Simple Interest', 'iq_02',
      `Find the simple interest on Rs. ${p} at ${r}% per year for ${t} year(s).`,
      `रु ${toNeDigits(p)} को वार्षिक ${toNeDigits(r)}% ब्याजदरले ${toNeDigits(t)} वर्षको साधारण ब्याज कति हुन्छ?`,
      pickFourNumeric(ans, [ans - 40, ans + 40, ans + 100, ans - 80, ans + 120].filter((n) => n > 0), rng, (n) => `Rs. ${n}`, (n) => `रु ${toNeDigits(n)}`),
      `SI = (P × T × R) / 100 = (${p} × ${t} × ${r}) / 100 = Rs. ${ans}.`,
      `ब्याज = (${toNeDigits(p)} × ${toNeDigits(t)} × ${toNeDigits(r)}) / १०० = रु ${toNeDigits(ans)}।`,
      'Medium'
    );
  }

  // 11. BODMAS / Mental Math (80 questions)
  for (let i = 0; i < 80; i++) {
    const a = 4 + (i % 15);
    const b = 3 + (i % 8);
    const c = 2 + (i % 11);
    const ans = a * b + c;
    push(
      'Mental Arithmetic', 'iq_02',
      `Evaluate using order of operations: ${a} × ${b} + ${c} = ?`,
      `हल गर्नुहोस्: ${toNeDigits(a)} × ${toNeDigits(b)} + ${toNeDigits(c)} = ?`,
      pickFourNumeric(ans, [a * (b + c), ans - c, ans + b, ans + 2, ans - 4].filter((n) => n >= 0), rng),
      `Multiply first: ${a} × ${b} = ${a * b}; then add ${c} = ${ans}.`,
      `पहिले गुणन: ${toNeDigits(a * b)}; अनि +${toNeDigits(c)} = ${toNeDigits(ans)}।`,
      'Easy'
    );
  }

  // 12. Profit & Loss (60 questions)
  for (let i = 0; i < 60; i++) {
    const cp = (2 + (i % 12)) * 100;
    const isProfit = i % 2 === 0;
    const pct = [5, 10, 15, 20, 25][i % 5];
    const delta = (cp * pct) / 100;
    const sp = isProfit ? cp + delta : cp - delta;
    push(
      'Profit & Loss', 'iq_02',
      `An item bought for Rs. ${cp} is sold at a ${pct}% ${isProfit ? 'profit' : 'loss'}. What is its selling price?`,
      `रु ${toNeDigits(cp)} मा किनिएको सामान ${toNeDigits(pct)}% ${isProfit ? 'नाफामा' : 'नोक्सानमा'} बेच्दा विक्रय मूल्य कति हुन्छ?`,
      pickFourNumeric(sp, [sp + 20, sp - 20, isProfit ? cp - delta : cp + delta, sp + 50, sp - 30].filter((n) => n > 0), rng, (n) => `Rs. ${n}`, (n) => `रु ${toNeDigits(n)}`),
      `${pct}% of ${cp} = ${delta}. SP = ${cp} ${isProfit ? '+' : '−'} ${delta} = Rs. ${sp}.`,
      `${toNeDigits(cp)} को ${toNeDigits(pct)}% = ${toNeDigits(delta)}। विक्रय मूल्य = रु ${toNeDigits(sp)}।`,
      'Medium'
    );
  }

  // 13. Clock Angles (24 exact H:00 and H:30 problems)
  for (let h = 1; h <= 12; h++) {
    const raw0 = (h % 12) * 30;
    const ang0 = Math.min(raw0, 360 - raw0);
    push(
      'Clock Angles', 'iq_02',
      `What is the smaller angle between hour and minute hands at ${h}:00?`,
      `घडीमा ${toNeDigits(h)}:०० बजे घण्टा र मिनेटको सुईबीचको सानो कोण कति हुन्छ?`,
      pickFourNumeric(ang0, [ang0 + 15, ang0 - 15, ang0 + 30, ang0 + 45, ang0 - 30, ang0 - 45, ang0 + 60, ang0 - 60].filter((a) => a >= 0 && a <= 180), rng, (n) => `${n}°`, (n) => `${toNeDigits(n)}°`),
      `At ${h}:00 the smaller angle is min(${raw0}°, ${360 - raw0}°) = ${ang0}°.`,
      `${toNeDigits(h)}:०० बजे सानो कोण ${toNeDigits(ang0)}° हुन्छ।`,
      'Medium'
    );
    const raw30 = Math.abs((h % 12) * 30 + 15 - 180);
    const ang30 = Math.min(raw30, 360 - raw30);
    push(
      'Clock Angles', 'iq_02',
      `What is the smaller angle between hour and minute hands at ${h}:30?`,
      `घडीमा ${toNeDigits(h)}:३० बजे घण्टा र मिनेटको सुईबीचको सानो कोण कति हुन्छ?`,
      pickFourNumeric(ang30, [ang30 + 15, ang30 - 15, ang30 + 30, ang30 + 45, ang30 - 30, ang30 - 45, ang30 + 60, ang30 - 60].filter((a) => a >= 0 && a <= 180), rng, (n) => `${n}°`, (n) => `${toNeDigits(n)}°`),
      `Hour hand = ${((h % 12) * 30) + 15}°, minute hand = 180° → smaller angle = ${ang30}°.`,
      `सानो कोण = ${toNeDigits(ang30)}°।`,
      'Hard'
    );
  }

  // 14. Calendar Day Shift (28 questions)
  const days = [
    { en: 'Sunday', ne: 'आइतबार' }, { en: 'Monday', ne: 'सोमबार' },
    { en: 'Tuesday', ne: 'मङ्गलबार' }, { en: 'Wednesday', ne: 'बुधबार' },
    { en: 'Thursday', ne: 'बिहीबार' }, { en: 'Friday', ne: 'शुक्रबार' },
    { en: 'Saturday', ne: 'शनिबार' },
  ];
  for (let i = 0; i < 28; i++) {
    const startIdx = i % 7;
    const add = 10 + i * 3;
    const ansIdx = (startIdx + add) % 7;
    push(
      'Calendar Logic', 'iq_02',
      `If today is ${days[startIdx].en}, what day will it be after ${add} days?`,
      `यदि आज ${days[startIdx].ne} हो भने ${toNeDigits(add)} दिनपछि कुन बार हुन्छ?`,
      pickFour(days[ansIdx], days, rng),
      `${add} mod 7 = ${add % 7}. Counting ${add % 7} day(s) forward from ${days[startIdx].en} gives ${days[ansIdx].en}.`,
      `${toNeDigits(add)} ÷ ७ गर्दा शेष ${toNeDigits(add % 7)} हुन्छ। त्यसैले ${days[ansIdx].ne} पर्छ।`,
      'Medium'
    );
  }

  // 15. Speed-Distance-Time (30 questions)
  for (let i = 0; i < 30; i++) {
    const speed = 20 + (i % 10) * 10; // km/h
    const time = 2 + (i % 5); // hours
    const dist = speed * time;
    push(
      'Speed & Distance', 'iq_02',
      `A vehicle travels at ${speed} km/h for ${time} hours. What distance does it cover?`,
      `एउटा गाडी ${toNeDigits(speed)} कि.मी./घण्टाको गतिमा ${toNeDigits(time)} घण्टा गुड्दा कति दूरी पार गर्छ?`,
      pickFourNumeric(dist, [dist - speed, dist + speed, dist + 20, dist - 15, dist + 30].filter((n) => n > 0), rng, (n) => `${n} km`, (n) => `${toNeDigits(n)} कि.मी.`),
      `Distance = Speed × Time = ${speed} × ${time} = ${dist} km.`,
      `दूरी = गति × समय = ${toNeDigits(speed)} × ${toNeDigits(time)} = ${toNeDigits(dist)} कि.मी.।`,
      'Easy'
    );
  }

  return out;
}

let cachedGK: GeneratedQuestion[] | null = null;
let cachedIQ: GeneratedQuestion[] | null = null;

export function getGeneratedGK(): GeneratedQuestion[] {
  if (!cachedGK) cachedGK = buildGeneratedGK();
  return cachedGK;
}

export function getGeneratedIQ(): GeneratedQuestion[] {
  if (!cachedIQ) cachedIQ = buildGeneratedIQ();
  return cachedIQ;
}
