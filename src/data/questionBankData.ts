import { getGeneratedGK, getGeneratedIQ } from './generatedQuestions';

export type QuestionCategoryId =
  | 'gk'
  | 'iq'
  | 'loksewa'
  | 'banking'
  | 'shikshak'
  | 'nepal_police'
  | 'armed_police_force'
  | 'nepal_army';

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface DemoQuestion {
  id: string;
  category: QuestionCategoryId;
  subtopic?: string;
  questionEn: string;
  questionNe: string;
  optionsEn: [string, string, string, string];
  optionsNe: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;
  explanationNe: string;
  topicId: string;
  chapterId: string;
  difficulty: QuestionDifficulty;
  marks: number;
  isDemo: true;
}

export const questionCategories: Array<{
  id: QuestionCategoryId;
  labelEn: string;
  labelNe: string;
}> = [
  { id: 'gk', labelEn: 'GK (1000+)', labelNe: 'सामान्य ज्ञान (१०००+)' },
  { id: 'iq', labelEn: 'IQ (1000+)', labelNe: 'बौद्धिक परीक्षण (१०००+)' },
  { id: 'loksewa', labelEn: 'Loksewa Sewa', labelNe: 'लोकसेवा सेवा' },
  { id: 'banking', labelEn: 'Banking Sewa', labelNe: 'बैंकिङ सेवा' },
  { id: 'shikshak', labelEn: 'Shikshak Sewa (TSC)', labelNe: 'शिक्षक सेवा (TSC)' },
  { id: 'nepal_police', labelEn: 'Nepal Police', labelNe: 'नेपाल प्रहरी' },
  { id: 'armed_police_force', labelEn: 'APF Nepal', labelNe: 'सशस्त्र प्रहरी बल' },
  { id: 'nepal_army', labelEn: 'Nepal Army', labelNe: 'नेपाली सेना' },
];

type TupleQ = [
  string, // en
  string, // ne
  [string, string, string, string], // optsEn
  [string, string, string, string], // optsNe
  0 | 1 | 2 | 3, // correct
  string, // expEn
  string, // expNe
  QuestionDifficulty
];

const buildCategory = (
  category: QuestionCategoryId,
  chapterId: string,
  items: TupleQ[]
): DemoQuestion[] =>
  items.map((item, i) => ({
    id: `${category}_${String(i + 1).padStart(2, '0')}`,
    category,
    questionEn: item[0],
    questionNe: item[1],
    optionsEn: item[2],
    optionsNe: item[3],
    correctIndex: item[4],
    explanationEn: item[5],
    explanationNe: item[6],
    topicId: `${chapterId}_t${(i % 2) + 1}`,
    chapterId,
    difficulty: item[7],
    marks: 2,
    isDemo: true,
  }));

const gkItems: TupleQ[] = [
  ['Which is the highest peak in the world?', 'विश्वको सर्वोच्च शिखर कुन हो?', ['Mount Everest', 'K2', 'Kanchenjunga', 'Makalu'], ['सगरमाथा', 'के-टु', 'कञ्चनजङ्घा', 'मकालु'], 0, 'Sagarmatha (Mount Everest) stands at 8,848.86 m.', 'सगरमाथाको उचाइ ८,८४८.८६ मिटर छ।', 'Easy'],
  ['Which is the largest lake in Nepal by area?', 'क्षेत्रफलका हिसाबले नेपालको सबैभन्दा ठूलो ताल कुन हो?', ['Phewa', 'Rara', 'Tilicho', 'Phoksundo'], ['फेवा', 'रारा', 'तिलिचो', 'फोक्सुन्डो'], 1, 'Rara Lake in Mugu is the largest lake in Nepal.', 'मुगुको रारा ताल नेपालको सबैभन्दा ठूलो ताल हो।', 'Easy'],
  ['How many provinces are there in Nepal?', 'नेपालमा जम्मा कति वटा प्रदेश छन्?', ['5', '6', '7', '8'], ['५', '६', '७', '८'], 2, 'The Constitution establishes seven federal provinces.', 'संविधानले सात प्रदेशको व्यवस्था गरेको छ।', 'Easy'],
  ['Which is the longest river flowing inside Nepal?', 'नेपालको सबैभन्दा लामो नदी कुन हो?', ['Koshi', 'Karnali', 'Gandaki', 'Bagmati'], ['कोशी', 'कर्णाली', 'गण्डकी', 'बागमती'], 1, 'Karnali is the longest river in Nepal (~507 km inside Nepal).', 'कर्णाली नेपालभित्र बग्ने सबैभन्दा लामो नदी हो।', 'Easy'],
  ['Which city is the capital of Nepal?', 'नेपालको राजधानी कुन शहर हो?', ['Pokhara', 'Biratnagar', 'Kathmandu', 'Lalitpur'], ['पोखरा', 'विराटनगर', 'काठमाडौँ', 'ललितपुर'], 2, 'Kathmandu is the federal capital of Nepal.', 'काठमाडौँ नेपालको संघीय राजधानी हो।', 'Easy'],
  ['What is the SI unit of electric current?', 'विद्युतीय प्रवाहको SI एकाइ के हो?', ['Volt', 'Ohm', 'Ampere', 'Watt'], ['भोल्ट', 'ओम', 'एम्पियर', 'वाट'], 2, 'Ampere measures electric current.', 'एम्पियरले विद्युतीय प्रवाह नाप्छ।', 'Easy'],
  ['Which planet is known as the Red Planet?', 'कुन ग्रहलाई रातो ग्रह भनिन्छ?', ['Venus', 'Mars', 'Jupiter', 'Mercury'], ['शुक्र', 'मङ्गल', 'बृहस्पति', 'बुध'], 1, 'Iron oxide dust gives Mars its reddish color.', 'आइरन अक्साइडका कारण मङ्गल ग्रह रातो देखिन्छ।', 'Easy'],
  ['Which gas makes up most of Earth’s atmosphere?', 'पृथ्वीको वायुमण्डलमा सबैभन्दा बढी कुन ग्यास छ?', ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], ['अक्सिजन', 'कार्बन डाइअक्साइड', 'नाइट्रोजन', 'आर्गन'], 2, 'Nitrogen accounts for roughly 78% of dry air.', 'नाइट्रोजन करिब ७८% हुन्छ।', 'Easy'],
  ['Which organ pumps blood throughout the human body?', 'मानव शरीरमा रगत पम्प गर्ने अङ्ग कुन हो?', ['Lung', 'Kidney', 'Heart', 'Liver'], ['फोक्सो', 'मृगौला', 'मुटु', 'कलेजो'], 2, 'The heart circulates blood across the body.', 'मुटुले शरीरभरि रगत प्रवाह गर्छ।', 'Easy'],
  ['Who is regarded as the Light of Asia?', 'एसियाको ज्योति भनेर कसलाई चिनिन्छ?', ['Ashoka', 'Gautam Buddha', 'Confucius', 'Araniko'], ['अशोक', 'गौतम बुद्ध', 'कन्फ्युसियस', 'अरनिको'], 1, 'Siddhartha Gautam (Buddha) was born in Lumbini, Nepal.', 'सिद्धार्थ गौतम बुद्धको जन्म लुम्बिनीमा भएको हो।', 'Easy'],
  ['Which is the deepest lake in Nepal?', 'नेपालको सबैभन्दा गहिरो ताल कुन हो?', ['Rara', 'Shey Phoksundo', 'Begnas', 'Gosaikunda'], ['रारा', 'शे-फोक्सुन्डो', 'बेगनास', 'गोसाइँकुण्ड'], 1, 'Shey Phoksundo in Dolpa is Nepal’s deepest lake.', 'डोल्पाको शे-फोक्सुन्डो नेपालको सबैभन्दा गहिरो ताल हो।', 'Medium'],
  ['How many districts does Nepal have?', 'नेपालमा जम्मा कति वटा जिल्ला छन्?', ['75', '76', '77', '78'], ['७५', '७६', '७७', '७८'], 2, 'Nepal is divided into 77 districts across 7 provinces.', 'नेपालमा ७ प्रदेश अन्तर्गत ७७ जिल्ला छन्।', 'Easy'],
  ['Which is the largest continent by land area?', 'क्षेत्रफलका हिसाबले विश्वको सबैभन्दा ठूलो महादेश कुन हो?', ['Africa', 'Asia', 'North America', 'Europe'], ['अफ्रिका', 'एसिया', 'उत्तर अमेरिका', 'युरोप'], 1, 'Asia is the largest and most populous continent.', 'एसिया सबैभन्दा ठूलो महादेश हो।', 'Easy'],
  ['Which vitamin is synthesized in skin with sunlight?', 'सूर्यको प्रकाशबाट शरीरमा कुन भिटामिन बन्छ?', ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'], ['भिटामिन A', 'भिटामिन B12', 'भिटामिन C', 'भिटामिन D'], 3, 'Sunlight triggers Vitamin D synthesis in the skin.', 'सूर्यको किरणले छालामा भिटामिन D बनाउँछ।', 'Easy'],
  ['Which is the smallest ocean on Earth?', 'पृथ्वीको सबैभन्दा सानो महासागर कुन हो?', ['Indian', 'Atlantic', 'Arctic', 'Southern'], ['हिन्द', 'आन्ध्र', 'आर्कटिक', 'दक्षिणी'], 2, 'The Arctic Ocean is the smallest and shallowest ocean.', 'आर्कटिक महासागर सबैभन्दा सानो हो।', 'Medium'],
  ['What is the chemical symbol for gold?', 'सुनको रासायनिक सङ्केत के हो?', ['Ag', 'Au', 'Fe', 'Cu'], ['Ag', 'Au', 'Fe', 'Cu'], 1, 'Au derives from the Latin word aurum.', 'Au ल्याटिन शब्द aurum बाट आएको हो।', 'Easy'],
  ['Which national park in Nepal is famous for one-horned rhinos?', 'नेपालको कुन राष्ट्रिय निकुञ्ज एकसिङ्गे गैंडाका लागि प्रसिद्ध छ?', ['Rara', 'Chitwan', 'Sagarmatha', 'Langtang'], ['रारा', 'चितवन', 'सगरमाथा', 'लाङटाङ'], 1, 'Chitwan National Park is a UNESCO site known for rhinos.', 'चितवन राष्ट्रिय निकुञ्ज एकसिङ्गे गैंडाका लागि प्रसिद्ध छ।', 'Easy'],
  ['What is the boiling point of pure water at sea level?', 'समुद्री सतहमा शुद्ध पानी कति डिग्री सेल्सियसमा उम्लिन्छ?', ['90°C', '100°C', '110°C', '120°C'], ['९०°C', '१००°C', '११०°C', '१२०°C'], 1, 'At 1 atm pressure, water boils at 100°C.', 'सामान्य चापमा पानी १००°C मा उम्लिन्छ।', 'Easy'],
  ['Which instrument measures atmospheric pressure?', 'वायुमण्डलीय चाप नाप्ने यन्त्र कुन हो?', ['Thermometer', 'Barometer', 'Hygrometer', 'Anemometer'], ['थर्मोमिटर', 'ब्यारोमिटर', 'हाइग्रोमिटर', 'एनिमोमिटर'], 1, 'A barometer measures atmospheric pressure.', 'ब्यारोमिटरले वायुमण्डलीय चाप नाप्छ।', 'Medium'],
  ['Which desert is the largest hot desert in the world?', 'विश्वको सबैभन्दा ठूलो तातो मरुभूमि कुन हो?', ['Gobi', 'Kalahari', 'Sahara', 'Thar'], ['गोबी', 'कालाहारी', 'सहारा', 'थार'], 2, 'The Sahara Desert spans much of North Africa.', 'सहारा विश्वको सबैभन्दा ठूलो तातो मरुभूमि हो।', 'Easy'],
];

const iqItems: TupleQ[] = [
  ['Find the next number: 2, 4, 8, 16, ?', 'अर्को अंक पत्ता लगाउनुहोस्: २, ४, ८, १६, ?', ['24', '30', '32', '36'], ['२४', '३०', '३२', '३६'], 2, 'Each term doubles: 16 × 2 = 32.', 'प्रत्येक अंक दोब्बर हुन्छ: १६ × २ = ३२।', 'Easy'],
  ['Find the next number: 5, 10, 15, 20, ?', 'अर्को अंक पत्ता लगाउनुहोस्: ५, १०, १५, २०, ?', ['22', '25', '30', '35'], ['२२', '२५', '३०', '३५'], 1, 'Constant difference of +5.', 'प्रत्येकमा +५ जोडिन्छ।', 'Easy'],
  ['Which word does not belong?', 'कुन शब्द समूहसँग मिल्दैन?', ['Apple', 'Mango', 'Carrot', 'Banana'], ['स्याउ', 'आँप', 'गाँजर', 'केरा'], 2, 'Carrot is a vegetable; the others are fruits.', 'गाँजर तरकारी हो, अन्य फलफूल हुन्।', 'Easy'],
  ['If CAT = 3-1-20, what is DOG?', 'यदि CAT = ३-१-२० भए DOG के हुन्छ?', ['4-15-7', '4-14-7', '5-15-7', '4-15-8'], ['४-१५-७', '४-१४-७', '५-१५-७', '४-१५-८'], 0, 'D=4, O=15, G=7 in alphabetical position.', 'अंग्रेजी वर्णक्रम अनुसार D=4, O=15, G=7।', 'Medium'],
  ['Find the missing number: 1, 4, 9, 16, ?', 'छुटेको अंक पत्ता लगाउनुहोस्: १, ४, ९, १६, ?', ['20', '24', '25', '28'], ['२०', '२४', '२५', '२८'], 2, 'Consecutive squares: 5² = 25.', 'लगातार वर्ग संख्या: ५² = २५।', 'Easy'],
  ['Book is to Reading as Fork is to?', 'पुस्तक : पढाइ :: काँटा : ?', ['Drawing', 'Eating', 'Sleeping', 'Running'], ['चित्र', 'खानु', 'सुत्नु', 'दौडनु'], 1, 'A book is used for reading; a fork for eating.', 'काँटा खाने काममा प्रयोग हुन्छ।', 'Easy'],
  ['What is 25% of 200?', '२०० को २५% कति हुन्छ?', ['25', '40', '50', '75'], ['२५', '४०', '५०', '७५'], 2, '200 × 0.25 = 50.', '२०० × ०.२५ = ५०।', 'Easy'],
  ['Find the next letter: A, C, E, G, ?', 'अर्को अक्षर कुन हो: A, C, E, G, ?', ['H', 'I', 'J', 'K'], ['H', 'I', 'J', 'K'], 1, 'Skip one letter each step (+2).', 'एक अक्षर बिराएर (+२) जान्छ।', 'Easy'],
  ['If today is Monday, what day is it after 3 days?', 'आज सोमबार हो भने ३ दिनपछि कुन बार हुन्छ?', ['Wednesday', 'Thursday', 'Friday', 'Saturday'], ['बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'], 1, 'Mon + 3 days = Thursday.', 'सोमबार + ३ दिन = बिहीबार।', 'Easy'],
  ['Which is the odd number out?', 'कुन संख्या अरूभन्दा फरक छ?', ['2', '4', '6', '9'], ['२', '४', '६', '९'], 3, '9 is odd; the others are even.', '९ बिजोर हो, अन्य जोर हुन्।', 'Easy'],
  ['Complete the ratio: 3 : 9 :: 5 : ?', 'अनुपात पूरा गर्नुहोस्: ३ : ९ :: ५ : ?', ['15', '20', '25', '30'], ['१५', '२०', '२५', '३०'], 2, 'Square relationship: 5² = 25.', 'वर्ग सम्बन्ध: ५² = २५।', 'Easy'],
  ['How many sides does a hexagon have?', 'षड्भुजमा कति वटा भुजा हुन्छन्?', ['5', '6', '7', '8'], ['५', '६', '७', '८'], 1, 'A hexagon has 6 sides.', 'षड्भुजमा ६ भुजा हुन्छन्।', 'Easy'],
  ['Find the next term: 100, 90, 80, 70, ?', 'अर्को पद कुन हो: १००, ९०, ८०, ७०, ?', ['50', '55', '60', '65'], ['५०', '५५', '६०', '६५'], 2, 'Subtract 10 each step.', 'प्रत्येक पटक १० घट्छ।', 'Easy'],
  ['Facing North, turn 90° clockwise. Which direction?', 'उत्तर फर्केर ९०° घडीको दिशामा घुमे कुन दिशा हुन्छ?', ['West', 'East', 'South', 'North'], ['पश्चिम', 'पूर्व', 'दक्षिण', 'उत्तर'], 1, '90° clockwise from North is East.', 'उत्तरबाट ९०° दायाँ पूर्व हुन्छ।', 'Easy'],
  ['What is the average of 10, 20, and 30?', '१०, २० र ३० को औसत कति हुन्छ?', ['15', '20', '25', '30'], ['१५', '२०', '२५', '३०'], 1, '(10+20+30)/3 = 20.', '(१०+२०+३०)/३ = २०।', 'Easy'],
  ['Which comes next: 1, 1, 2, 3, 5, 8, ?', 'अर्को अंक कुन हो: १, १, २, ३, ५, ८, ?', ['11', '12', '13', '15'], ['११', '१२', '१३', '१५'], 2, 'Fibonacci sequence: 5 + 8 = 13.', 'फिबोनाच्ची अनुक्रम: ५ + ८ = १३।', 'Medium'],
  ['If 4 pens cost Rs. 40, what do 7 pens cost?', '४ कलमको रु ४० पर्छ भने ७ कलमको कति पर्छ?', ['Rs. 60', 'Rs. 65', 'Rs. 70', 'Rs. 80'], ['रु ६०', 'रु ६५', 'रु ७०', 'रु ८०'], 2, 'Each pen is Rs. 10; 7 × 10 = Rs. 70.', 'प्रति कलम रु १०; ७ × १० = रु ७०।', 'Easy'],
  ['Which shape has 3 corners?', '३ कुना भएको ज्यामितीय आकृति कुन हो?', ['Square', 'Triangle', 'Circle', 'Rectangle'], ['वर्ग', 'त्रिभुज', 'वृत्त', 'आयत'], 1, 'A triangle has 3 sides and 3 corners.', 'त्रिभुजका ३ भुजा र ३ कुना हुन्छन्।', 'Easy'],
  ['Clock shows 3:00. Angle between hour and minute hands?', 'घडीमा ३:०० बजे सुईबीचको कोण कति हुन्छ?', ['60°', '90°', '120°', '180°'], ['६०°', '९०°', '१२०°', '१८०°'], 1, '3 hours × 30° per hour = 90°.', '३ × ३०° = ९०°।', 'Medium'],
  ['Solve: 12 × 5 − 10 = ?', 'हल गर्नुहोस्: १२ × ५ − १० = ?', ['40', '45', '50', '60'], ['४०', '४५', '५०', '६०'], 2, '60 − 10 = 50 following order of operations.', 'पहिले गुणन ६०, अनि ६० − १० = ५०।', 'Easy'],
];

const loksewaItems: TupleQ[] = [
  ['How many tiers of government exist under Nepal’s federal system?', 'नेपालको संघीय शासन प्रणालीमा कति तहका सरकार छन्?', ['2', '3', '4', '5'], ['२', '३', '४', '५'], 1, 'Federal, Provincial, and Local levels.', 'संघ, प्रदेश र स्थानीय तह गरी ३ तह छन्।', 'Easy'],
  ['Which body conducts civil service recruitment exams in Nepal?', 'निजामती सेवामा पदपूर्तिको परीक्षा कुन निकायले लिन्छ?', ['Supreme Court', 'Public Service Commission', 'NRB', 'CIAA'], ['सर्वोच्च अदालत', 'लोक सेवा आयोग', 'नेपाल राष्ट्र बैंक', 'अख्तियार'], 1, 'The Public Service Commission (Lok Sewa Aayog).', 'लोक सेवा आयोगले परीक्षा सञ्चालन गर्छ।', 'Easy'],
  ['How many local levels (municipalities & rural municipalities) exist?', 'नेपालमा जम्मा कति वटा स्थानीय तह छन्?', ['743', '750', '753', '760'], ['७४३', '७५०', '७५३', '७६०'], 2, '753 local levels across Nepal.', 'नेपालमा ७५३ स्थानीय तह छन्।', 'Easy'],
  ['How many metropolitan cities are there in Nepal?', 'नेपालमा कति वटा महानगरपालिका छन्?', ['4', '5', '6', '7'], ['४', '५', '६', '७'], 2, 'Kathmandu, Lalitpur, Pokhara, Bharatpur, Birgunj, Biratnagar.', 'नेपालमा ६ महानगरपालिका छन्।', 'Easy'],
  ['What does "Good Governance" emphasize?', 'सुशासनले मुख्य रूपमा केमा जोड दिन्छ?', ['Secrecy', 'Transparency & accountability', 'Delay', 'Centralization only'], ['गोप्यता', 'पारदर्शिता र जवाफदेहिता', 'ढिलासुस्ती', 'केन्द्रीकरण मात्र'], 1, 'Transparency, accountability, and rule of law.', 'पारदर्शिता, जवाफदेहिता र विधिको शासन।', 'Easy'],
  ['Which organ of the state makes laws?', 'राज्यको कुन अङ्गले कानून निर्माण गर्छ?', ['Executive', 'Legislature', 'Judiciary', 'Commission'], ['कार्यपालिका', 'व्यवस्थापिका', 'न्यायपालिका', 'आयोग'], 1, 'The legislature enacts legislation.', 'व्यवस्थापिकाले कानून बनाउँछ।', 'Easy'],
  ['Which organ interprets laws and administers justice?', 'कानूनको व्याख्या र न्याय सम्पादन कुन अङ्गले गर्छ?', ['Judiciary', 'Executive', 'Parliament', 'Cabinet'], ['न्यायपालिका', 'कार्यपालिका', 'संसद', 'मन्त्रिपरिषद'], 0, 'The judiciary ensures independent justice.', 'न्यायपालिकाले स्वतन्त्र न्याय सम्पादन गर्छ।', 'Easy'],
  ['Who is the Head of State of Nepal?', 'नेपालको राष्ट्रप्रमुख को हुन्?', ['Prime Minister', 'President', 'Speaker', 'Chief Justice'], ['प्रधानमन्त्री', 'राष्ट्रपति', 'सभामुख', 'प्रधानन्यायाधीश'], 1, 'The President serves as the Head of State.', 'राष्ट्रपति नेपालको राष्ट्रप्रमुख हुन्।', 'Easy'],
  ['What does RTI stand for in public administration?', 'सार्वजनिक प्रशासनमा RTI को पूर्ण रूप के हो?', ['Right to Information', 'Rule of Tax Income', 'Regional Trade Index', 'Record Transfer Item'], ['सूचनाको हक', 'कर नियम', 'क्षेत्रीय व्यापार सूचक', 'अभिलेख हस्तान्तरण'], 0, 'Right to Information promotes open governance.', 'सूचनाको हकले पारदर्शिता बढाउँछ।', 'Easy'],
  ['Filing records systematically helps chiefly with what?', 'व्यवस्थित अभिलेख राख्नाले मुख्यतया केमा मद्दत गर्छ?', ['Clutter', 'Quick retrieval & accountability', 'Delays', 'Higher costs'], ['अव्यवस्था', 'छिटो प्राप्ति र जवाफदेहिता', 'ढिलाइ', 'उच्च खर्च'], 1, 'Organized records speed up service delivery.', 'व्यवस्थित फाइलिङले सेवा छिटो र पारदर्शी बनाउँछ।', 'Easy'],
  ['What is the upper house of Nepal’s Federal Parliament called?', 'नेपालको संघीय संसदको माथिल्लो सदनलाई के भनिन्छ?', ['National Assembly', 'House of Commons', 'Senate', 'Pradesh Sabha'], ['राष्ट्रिय सभा', 'हाउस अफ कमन्स', 'सिनेट', 'प्रदेश सभा'], 0, 'The National Assembly (Rastriya Sabha).', 'माथिल्लो सदन राष्ट्रिय सभा हो।', 'Easy'],
  ['How many fundamental rights are enumerated in Part 3 of the Constitution?', 'नेपालको संविधानको भाग ३ मा कति वटा मौलिक हक छन्?', ['25', '28', '31', '35'], ['२५', '२८', '३१', '३५'], 2, 'Articles 16–46 cover 31 fundamental rights.', 'धारा १६ देखि ४६ सम्म ३१ मौलिक हक छन्।', 'Medium'],
  ['Which concept refers to transferring authority to lower levels?', 'तल्लो तहमा अधिकार प्रत्यायोजन गर्ने प्रक्रियालाई के भनिन्छ?', ['Decentralization', 'Monopoly', 'Autocracy', 'Secrecy'], ['विकेन्द्रीकरण', 'एकाधिकार', 'तानाशाही', 'गोप्यता'], 0, 'Decentralization brings services closer to citizens.', 'विकेन्द्रीकरणले सेवा नागरिकनजिक पुर्याउँछ।', 'Easy'],
  ['What is the main goal of a Citizen Charter?', 'नागरिक बडापत्रको मुख्य उद्देश्य के हो?', ['Hide procedures', 'Inform citizens of service standards', 'Increase fees', 'Limit access'], ['प्रक्रिया लुकाउनु', 'सेवाको मापदण्ड र समय जानकारी दिनु', 'शुल्क बढाउनु', 'पहुँच रोक्नु'], 1, 'Citizen charters clarify fees, time, and procedures.', 'नागरिक बडापत्रले सेवा, समय र शुल्क स्पष्ट पार्छ।', 'Easy'],
  ['Which principle treats equal citizens equally before the law?', 'कानूनको नजरमा सबै नागरिक समान हुने सिद्धान्त कुन हो?', ['Arbitrariness', 'Rule of Law', 'Favoritism', 'Nepotism'], ['मनपरी', 'विधिको शासन', 'पक्षपात', 'नातावाद'], 1, 'Rule of law prevents arbitrary governance.', 'विधिको शासनले समानता सुनिश्चित गर्छ।', 'Easy'],
  ['Effective communication in an office requires:', 'कार्यालयमा प्रभावकारी सञ्चारका लागि के आवश्यक छ?', ['Ambiguity', 'Clarity & feedback', 'Silence', 'Rumors'], ['अस्पष्टता', 'स्पष्टता र पृष्ठपोषण', 'मौनता', 'हल्ला'], 1, 'Clear messaging plus feedback avoids misunderstandings.', 'स्पष्ट सन्देश र पृष्ठपोषण आवश्यक हुन्छ।', 'Easy'],
  ['What is a fiscal budget?', 'आर्थिक वर्षको बजेट भन्नाले के बुझिन्छ?', ['Only tax penalties', 'Plan of estimated revenue & expenditure', 'Personal savings', 'Weather report'], ['जरिवाना सूची', 'अनुमानित आय र व्ययको योजना', 'व्यक्तिगत बचत', 'मौसम प्रतिवेदन'], 1, 'A budget projects government revenue and spending.', 'बजेटले अनुमानित आय-व्यय प्रस्तुत गर्छ।', 'Easy'],
  ['Audit primarily verifies:', 'लेखापरीक्षणले मुख्यतया के जाँच गर्छ?', ['Decor', 'Financial accuracy & compliance', 'Weather', 'Uniforms'], ['सजावट', 'आर्थिक शुद्धता र नियम पालना', 'मौसम', 'पोसाक'], 1, 'Audits verify financial records against rules.', 'लेखापरीक्षणले वित्तीय पारदर्शिता र शुद्धता जाँच्छ।', 'Easy'],
  ['Ethical civil servants uphold:', 'नैतिक निजामती कर्मचारीले के पालना गर्छन्?', ['Bias', 'Integrity & impartiality', 'Personal favors', 'Carelessness'], ['पक्षपात', 'इमानदारिता र निष्पक्षता', 'व्यक्तिगत स्वार्थ', 'लापरबाही'], 1, 'Integrity and impartiality build public trust.', 'इमानदारिता र निष्पक्षताले जनविश्वास बढाउँछ।', 'Easy'],
  ['Planning is considered which step of management?', 'योजना बनाउनु व्यवस्थापनको कुन चरण हो?', ['Final step', 'First/primary step', 'Optional step', 'External audit'], ['अन्तिम चरण', 'पहिलो/प्रमुख चरण', 'वैकल्पिक चरण', 'बाह्य लेखा'], 1, 'Planning sets objectives before organizing and directing.', 'लक्ष्य निर्धारण र योजना व्यवस्थापनको पहिलो चरण हो।', 'Easy'],
];

const bankingItems: TupleQ[] = [
  ['Which institution is the central bank of Nepal?', 'नेपालको केन्द्रीय बैंक कुन हो?', ['Rastriya Banijya Bank', 'Nepal Rastra Bank', 'Nepal Bank Ltd', 'ADBL'], ['राष्ट्रिय वाणिज्य बैंक', 'नेपाल राष्ट्र बैंक', 'नेपाल बैंक लि.', 'कृषि विकास बैंक'], 1, 'Nepal Rastra Bank (NRB) serves as the central bank.', 'नेपाल राष्ट्र बैंक नेपालको केन्द्रीय बैंक हो।', 'Easy'],
  ['What is the currency of Nepal?', 'नेपालको मुद्रा कुन हो?', ['Rupee (NPR)', 'Taka', 'Dollar', 'Euro'], ['रुपैयाँ (NPR)', 'टाका', 'डलर', 'युरो'], 0, 'The Nepalese Rupee (NPR) is Nepal’s currency.', 'नेपाली रुपैयाँ (NPR) नेपालको आधिकारिक मुद्रा हो।', 'Easy'],
  ['What does ATM stand for?', 'ATM को पूर्ण रूप के हो?', ['Any Time Money', 'Automated Teller Machine', 'Auto Tax Module', 'Active Transfer Mode'], ['एनी टाइम मनी', 'अटोमेटेड टेलर मेसिन', 'अटो ट्याक्स मोड्युल', 'एक्टिभ ट्रान्सफर मोड'], 1, 'Automated Teller Machine.', 'अटोमेटेड टेलर मेसिन।', 'Easy'],
  ['What is a savings account primarily used for?', 'बचत खाता मुख्य रूपमा केका लागि प्रयोग हुन्छ?', ['Issuing currency', 'Personal deposits & interest', 'Printing checks for others', 'Setting tax laws'], ['नोट छपाइ', 'व्यक्तिगत बचत र ब्याज', 'नियम बनाउने', 'अन्तर्राष्ट्रिय सन्धि'], 1, 'Savings accounts hold deposits and earn interest.', 'बचत खाताले निक्षेप राखी ब्याज दिन्छ।', 'Easy'],
  ['What does KYC stand for in banking?', 'बैंकिङमा KYC को पूर्ण रूप के हो?', ['Know Your Customer', 'Keep Your Cash', 'Key Yield Control', 'Knowledge Your Credit'], ['नो योर कस्टमर', 'किप योर क्यास', 'की यिल्ड कन्ट्रोल', 'नलेज योर क्रेडिट'], 0, 'Know Your Customer prevents identity and fraud risks.', 'ग्राहक पहिचान (KYC) ले वित्तीय जोखिम घटाउँछ।', 'Easy'],
  ['Simple interest formula is:', 'साधारण ब्याजको सूत्र कुन हो?', ['P×T×R / 100', 'P+T+R', 'P×R', 'T×R / P'], ['P×T×R / १००', 'P+T+R', 'P×R', 'T×R / P'], 0, 'I = (Principal × Time × Rate) / 100.', 'ब्याज = (साँवा × समय × दर) / १००।', 'Easy'],
  ['What is inflation?', 'मुद्रास्फीति भन्नाले के बुझिन्छ?', ['Falling prices', 'Sustained rise in general prices', 'Zero trade', 'Higher wages only'], ['मूल्य घट्नु', 'सामान्य मूल्य स्तर लगातार बढ्नु', 'शून्य व्यापार', 'तलब मात्र बढ्नु'], 1, 'Inflation reduces purchasing power over time.', 'मुद्रास्फीतिले पैसाको क्रयशक्ति घटाउँछ।', 'Easy'],
  ['Assets minus Liabilities equals:', 'सम्पत्ति घटाउ दायित्व बराबर के हुन्छ?', ['Expense', 'Equity / Capital', 'Tax', 'Loss'], ['खर्च', 'पूँजी / इक्विटी', 'कर', 'नोक्सान'], 1, 'Core accounting equation: Assets = Liabilities + Equity.', 'आधारभूत लेखा समीकरण: सम्पत्ति = दायित्व + पूँजी।', 'Easy'],
  ['A cheque is a written order to a:', 'चेक कसलाई दिइएको लिखित आदेश हो?', ['Post office', 'Bank', 'School', 'Hospital'], ['हुलाक', 'बैंक', 'विद्यालय', 'अस्पताल'], 1, 'A cheque instructs a bank to pay a specified sum.', 'चेकले बैंकलाई रकम भुक्तानी गर्न आदेश दिन्छ।', 'Easy'],
  ['Which bank type mainly serves farmers and agriculture?', 'मुख्यतया कृषि क्षेत्रमा सेवा दिने बैंक वर्ग कुन हो?', ['Central bank', 'Agricultural development bank', 'Mint only', 'Insurance'], ['केन्द्रीय बैंक', 'कृषि विकास बैंक', 'टकसाल', 'बीमा'], 1, 'Development banks support priority sectors like agriculture.', 'कृषि विकास बैंकले कृषि क्षेत्रलाई सहयोग गर्छ।', 'Easy'],
  ['Liquidity in banking means:', 'बैंकिङमा तरलता भन्नाले के बुझिन्छ?', ['Long-term land only', 'Ability to meet short-term cash needs', 'Building size', 'Staff count'], ['जग्गा मात्र', 'तत्काल नगद आवश्यकता पूरा गर्ने क्षमता', 'भवन आकार', 'कर्मचारी संख्या'], 1, 'Liquid assets convert quickly into cash.', 'तरल सम्पत्ति छिटो नगदमा रूपान्तरण हुन्छ।', 'Medium'],
  ['What does NPL stand for?', 'बैंकिङमा NPL को पूर्ण रूप के हो?', ['Net Profit Loss', 'Non-Performing Loan', 'National Pay Line', 'New Policy Limit'], ['नेट प्रोफिट लस', 'निष्क्रिय कर्जा (Non-Performing Loan)', 'नेसनल पे लाइन', 'नयाँ नीति सीमा'], 1, 'Loans overdue beyond threshold are classified as NPL.', 'समयमा नउठेका कर्जालाई निष्क्रिय कर्जा भनिन्छ।', 'Medium'],
  ['Compound interest earns interest on:', 'चक्रिय ब्याजमा ब्याज केमा लाग्छ?', ['Principal only', 'Principal plus accumulated interest', 'Taxes only', 'Fees only'], ['साँवा मात्र', 'साँवा र संचित ब्याज दुवैमा', 'कर मात्र', 'शुल्क मात्र'], 1, 'Interest compounds over each period.', 'चक्रिय ब्याजमा ब्याजको पनि ब्याज जोडिन्छ।', 'Easy'],
  ['What is monetary policy used for?', 'मौद्रिक नीति मुख्यतया केका लागि प्रयोग हुन्छ?', ['Road repair', 'Money supply & price stability', 'Exam grading', 'Sports'], ['सडक मर्मत', 'मुद्रा आपूर्ति र मूल्य स्थिरता', 'परीक्षा जाँच', 'खेलकुद'], 1, 'Central banks adjust rates and liquidity via monetary policy.', 'केन्द्रीय बैंकले मौद्रिक नीतिबाट मूल्य स्थिरता राख्छ।', 'Medium'],
  ['Debit cards draw money directly from:', 'डेबिट कार्डबाट पैसा सिधै कहाँबाट काटिन्छ?', ['Future loan only', 'Cardholder’s own bank account', 'Employer account', 'Neighbor’s account'], ['भविष्यको ऋण', 'कार्डधारककै बैंक खाताबाट', 'कार्यालय खाता', 'अरूको खाता'], 1, 'Debit cards access available funds directly.', 'डेबिट कार्डले आफ्नै खाताको मौज्दात प्रयोग गर्छ।', 'Easy'],
  ['Which financial statement shows profit or loss?', 'कुन वित्तीय विवरणले नाफा वा नोक्सान देखाउँछ?', ['Income Statement', 'Attendance Sheet', 'Inventory List', 'Passbook'], ['आय विवरण (Income Statement)', 'हाजिरी खाता', 'जिन्सी सूची', 'पासबुक'], 0, 'Income statements summarize revenue minus expenses.', 'आय विवरणले आम्दानी र खर्चको अन्तर देखाउँछ।', 'Easy'],
  ['What is a fixed deposit?', 'मुद्दती निक्षेप भन्नाले के हो?', ['Daily wallet', 'Deposit locked for a set term', 'ATM fee', 'Credit card'], ['दैनिक वालेट', 'निश्चित अवधिका लागि राखिने निक्षेप', 'एटिएम शुल्क', 'क्रेडिट कार्ड'], 1, 'Fixed deposits pay higher rates for fixed terms.', 'निश्चित अवधिसम्म राख्दा मुद्दतीमा बढी ब्याज पाइन्छ।', 'Easy'],
  ['AML in banking refers to:', 'बैंकिङमा AML ले के बुझाउँछ?', ['Anti-Money Laundering', 'Annual Market Loan', 'Asset Management Line', 'Automated Mail Log'], ['सम्पत्ति शुद्धीकरण निवारण', 'वार्षिक बजार ऋण', 'सम्पत्ति रेखा', 'मेल लग'], 0, 'AML safeguards banks against illicit money flows.', 'AML ले अवैध रकम प्रवाह रोक्छ।', 'Medium'],
  ['Double-entry bookkeeping records every transaction in:', 'दोहोरो लेखा प्रणालीमा प्रत्येक कारोबार कति पक्षमा राखिन्छ?', ['One account', 'At least two accounts (debit & credit)', 'Zero accounts', 'Ten accounts'], ['एक खातामा', 'डेबिट र क्रेडिट गरी कम्तीमा दुई पक्षमा', 'शून्य', 'दस खातामा'], 1, 'Every debit has an equal corresponding credit.', 'प्रत्येक डेबिटको बराबर क्रेडिट हुन्छ।', 'Easy'],
  ['What does PIN stand for on a bank card?', 'बैंक कार्डमा PIN को पूर्ण रूप के हो?', ['Personal Identification Number', 'Private Income Note', 'Public Index Name', 'Pay In Now'], ['पर्सनल आइडेन्टिफिकेसन नम्बर', 'प्राइभेट नोट', 'पब्लिक नाम', 'पे इन नाउ'], 0, 'PIN secures card transactions and should remain secret.', 'PIN सधैं गोप्य राख्नुपर्छ।', 'Easy'],
];

const policeItems: TupleQ[] = [
  ['What is the primary duty of police in society?', 'समाजमा प्रहरीको प्रमुख कर्तव्य के हो?', ['Tax collection', 'Maintain peace, order & prevent crime', 'Print currency', 'Pass laws'], ['कर उठाउनु', 'शान्ति सुरक्षा कायम गर्नु र अपराध रोकथाम', 'नोट छाप्नु', 'कानून बनाउनु'], 1, 'Police protect life, property, and public order.', 'प्रहरीले जनधनको सुरक्षा र शान्ति कायम राख्छ।', 'Easy'],
  ['Which quality is essential in community policing?', 'सामुदायिक प्रहरी सेवामा कुन गुण अत्यावश्यक छ?', ['Harshness', 'Public trust & cooperation', 'Secrecy only', 'Avoidance'], ['कठोरता', 'जनविश्वास र सहकार्य', 'गोप्यता मात्र', 'बेवास्ता'], 1, 'Community policing depends on citizen partnership.', 'नागरिक सहकार्य र विश्वास आधारभूत हुन्छ।', 'Easy'],
  ['What should be preserved first at an incident scene?', 'घटनास्थलमा सबैभन्दा पहिले के सुरक्षित गर्नुपर्छ?', ['Gossip', 'Safety & physical evidence', 'Media stage', 'Traffic jam'], ['हल्ला', 'सुरक्षा र भौतिक प्रमाण', 'मिडिया मञ्च', 'जाम'], 1, 'Securing life and evidence preserves investigation integrity.', 'सुरक्षा र प्रमाण संरक्षण अनुसन्धानको आधार हो।', 'Easy'],
  ['What is the emergency police contact number in Nepal?', 'नेपालमा प्रहरीको आपतकालीन नम्बर कुन हो?', ['100', '101', '102', '105'], ['१००', '१०१', '१०२', '१०५'], 0, '100 is Nepal’s police emergency helpline.', 'नेपालमा प्रहरी आपतकालीन नम्बर १०० हो।', 'Easy'],
  ['Respecting human rights during duty is:', 'ड्युटीमा मानवअधिकारको सम्मान गर्नु के हो?', ['Optional', 'A core legal & ethical obligation', 'Unnecessary', 'Private only'], ['वैकल्पिक', 'प्रमुख कानूनी र नैतिक दायित्व', 'अनावश्यक', 'निजी'], 1, 'Law enforcement must uphold constitutional rights.', 'मानवअधिकारको सम्मान प्रहरीको दायित्व हो।', 'Easy'],
  ['What does First Aid aim to do?', 'प्राथमिक उपचारको मुख्य उद्देश्य के हो?', ['Replace doctors', 'Preserve life & prevent worsening', 'Sell medicine', 'Delay help'], ['डाक्टर प्रतिस्थापन', 'जीवन बचाउनु र अवस्था नबिग्रन दिनु', 'औषधि बेच्नु', 'ढिला गर्नु'], 1, 'Immediate care stabilizes injured persons before medical help.', 'प्राथमिक उपचारले चिकित्सक नआउन्जेल जीवन जोगाउँछ।', 'Easy'],
  ['Traffic discipline helps reduce:', 'ट्राफिक अनुशासनले के घटाउन मद्दत गर्छ?', ['Road safety', 'Accidents & congestion', 'Signboards', 'Footpaths'], ['सडक सुरक्षा', 'दुर्घटना र सवारी जाम', 'साइनबोर्ड', 'फुटपाथ'], 1, 'Following rules lowers road collisions.', 'नियम पालनाले दुर्घटना कम गर्छ।', 'Easy'],
  ['Which branch of government oversees Nepal Police?', 'नेपाल प्रहरी कुन मन्त्रालय अन्तर्गत पर्दछ?', ['Home Affairs', 'Agriculture', 'Education', 'Forestry'], ['गृह मन्त्रालय', 'कृषि मन्त्रालय', 'शिक्षा मन्त्रालय', 'वन मन्त्रालय'], 0, 'Nepal Police operates under the Ministry of Home Affairs.', 'नेपाल प्रहरी गृह मन्त्रालय अन्तर्गत पर्छ।', 'Easy'],
  ['Clear incident reporting requires:', 'स्पष्ट घटना प्रतिवेदनमा के चाहिन्छ?', ['Rumors', 'Facts, time, place & neutrality', 'Guesses', 'Exaggeration'], ['अफवाह', 'तथ्य, समय, स्थान र निष्पक्षता', 'अनुमान', 'अतिशयोक्ति'], 1, 'Accurate objective reports support fair justice.', 'तथ्यपरक र निष्पक्ष प्रतिवेदन आवश्यक हुन्छ।', 'Easy'],
  ['Which number calls Fire Brigade in Nepal?', 'नेपालमा दमकलको आपतकालीन नम्बर कुन हो?', ['100', '101', '102', '103'], ['१००', '१०१', '१०२', '१०३'], 1, '101 connects to Fire Brigade services.', 'दमकल सेवाको नम्बर १०१ हो।', 'Easy'],
  ['Which number calls Ambulance services in Nepal?', 'नेपालमा एम्बुलेन्सको नम्बर कुन हो?', ['100', '101', '102', '103'], ['१००', '१०१', '१०२', '१०३'], 2, '102 is the ambulance helpline in Nepal.', 'एम्बुलेन्स सेवाको नम्बर १०२ हो।', 'Easy'],
  ['Which number connects to Traffic Police helpline in Kathmandu?', 'ट्राफिक प्रहरीको हटलाइन नम्बर कुन हो?', ['100', '101', '102', '103'], ['१००', '१०१', '१०२', '१०३'], 3, '103 is the Traffic Police hotline.', 'ट्राफिक प्रहरीको हटलाइन १०३ हो।', 'Easy'],
  ['Physical fitness is important in policing because:', 'प्रहरी सेवामा शारीरिक तन्दुरुस्ती किन महत्वपूर्ण छ?', ['Fashion', 'Readiness for demanding field duties', 'Paper only', 'Sleep'], ['फेसन', 'कठिन फिल्ड ड्युटीमा तत्पर रहन', 'कागज मात्र', 'निद्रा'], 1, 'Field operations demand stamina and agility.', 'फिल्ड सेवाका लागि शारीरिक क्षमता आवश्यक हुन्छ।', 'Easy'],
  ['Chain of command ensures:', 'आदेशको श्रृङ्खलाले के सुनिश्चित गर्छ?', ['Confusion', 'Clear authority & discipline', 'Slow response', 'Conflicts'], ['अन्योल', 'स्पष्ट अधिकार र अनुशासन', 'ढिलाइ', 'विवाद'], 1, 'Structured reporting prevents conflicting instructions.', 'अनुशासन र स्पष्ट समन्वय कायम राख्छ।', 'Easy'],
  ['Impartial investigation treats every party with:', 'निष्पक्ष अनुसन्धानले सबै पक्षलाई कसरी व्यवहार गर्छ?', ['Favoritism', 'Fairness & equality', 'Bias', 'Fear'], ['पक्षपात', 'न्याय र समानता', 'पूर्वाग्रह', 'डर'], 1, 'Evidence—not status—guides investigation.', 'तथ्य र प्रमाणका आधारमा समान व्यवहार हुन्छ।', 'Easy'],
  ['Good teamwork in patrol duties improves:', 'गस्तीमा राम्रो टिमवर्कले के बढाउँछ?', ['Risk', 'Response speed & safety', 'Arguments', 'Errors'], ['जोखिम', 'प्रतिकार्य गति र सुरक्षा', 'विवाद', 'गल्ती'], 1, 'Coordination improves officer and public safety.', 'समन्वयले सुरक्षा र प्रभावकारिता बढाउँछ।', 'Easy'],
  ['Cyber safety includes:', 'साइबर सुरक्षामा के पर्दछ?', ['Sharing passwords', 'Strong passwords & verifying links', 'Open banking PIN', 'Ignoring fraud'], ['पासवर्ड बाँड्नु', 'बलियो पासवर्ड र लिङ्क जाँच', 'PIN सार्वजनिक गर्नु', 'ठगी बेवास्ता'], 1, 'Basic hygiene prevents phishing and account theft.', 'बलियो पासवर्ड र सचेत प्रयोगले ठगी रोक्छ।', 'Easy'],
  ['Discipline in uniform reflects:', 'पोसाकमा अनुशासनले के झल्काउँछ?', ['Neglect', 'Professionalism & public confidence', 'Pride only', 'Silence'], ['लापरबाही', 'पेशागत मर्यादा र जनविश्वास', 'घमण्ड', 'मौनता'], 1, 'Uniform standards reinforce institutional dignity.', 'अनुशासनले संस्थाको प्रतिष्ठा र जनविश्वास बढाउँछ।', 'Easy'],
  ['De-escalation means:', 'तनाव न्यूनीकरण (De-escalation) भन्नाले के बुझिन्छ?', ['Raising anger', 'Calming conflict peacefully', 'Ignoring calls', 'Using force first'], ['क्रोध बढाउनु', 'शान्तिपूर्ण ढंगले विवाद मत्थर पार्नु', 'कल बेवास्ता', 'बल प्रयोग'], 1, 'Calm communication resolves tense situations safely.', 'संयमित संवादले सुरक्षित समाधान दिन्छ।', 'Easy'],
  ['Continuous learning helps officers adapt to:', 'निरन्तर सिकाइले प्रहरीलाई केमा सक्षम बनाउँछ?', ['Stagnation', 'New laws, tech & community needs', 'Forgetting rules', 'Isolation'], ['स्थिरता', 'नयाँ कानून, प्रविधि र समाजको आवश्यकता', 'नियम बिर्सन', 'एक्लोपन'], 1, 'Modern policing evolves alongside technology and law.', 'नयाँ प्रविधि र कानूनसँग अनुकूल हुन सघाउँछ।', 'Easy'],
];

const apfItems: TupleQ[] = [
  ['Armed Police Force Nepal operates under which ministry?', 'सशस्त्र प्रहरी बल नेपाल कुन मन्त्रालय अन्तर्गत पर्छ?', ['Home Affairs', 'Finance', 'Health', 'Tourism'], ['गृह मन्त्रालय', 'अर्थ मन्त्रालय', 'स्वास्थ्य मन्त्रालय', 'पर्यटन मन्त्रालय'], 0, 'APF Nepal works under the Ministry of Home Affairs.', 'सशस्त्र प्रहरी बल गृह मन्त्रालय अन्तर्गत पर्छ।', 'Easy'],
  ['Border security is one of the key roles of:', 'सीमा सुरक्षा कसको प्रमुख भूमिकामध्ये पर्दछ?', ['APF Nepal', 'Post Office', 'Weather Dept', 'Customs only'], ['सशस्त्र प्रहरी बल', 'हुलाक', 'मौसम विभाग', 'भन्सार मात्र'], 0, 'APF Nepal supports border security and disaster response.', 'सीमा सुरक्षा र विपद् उद्धार प्रमुख भूमिका हुन्।', 'Easy'],
  ['During earthquakes or floods, rescue prioritizes:', 'भूकम्प वा बाढीको बेला उद्धारमा पहिले के प्राथमिकता दिइन्छ?', ['Furniture', 'Human life', 'Cars', 'Luggage'], ['फर्निचर', 'मानव जीवन', 'गाडी', 'सामान'], 1, 'Saving human lives is always first priority.', 'मानव जीवनको रक्षा सधैं सर्वोच्च प्राथमिकता हो।', 'Easy'],
  ['Which quality is vital in disaster response teams?', 'विपद् उद्धार टोलीमा कुन गुण महत्वपूर्ण हुन्छ?', ['Panic', 'Calmness, training & teamwork', 'Solo acting', 'Delay'], ['आत्तिने', 'धैर्य, तालिम र टिमवर्क', 'एक्लै काम', 'ढिलाइ'], 1, 'Trained teamwork speeds safe rescues.', 'तालिमप्राप्त समन्वयले सुरक्षित उद्धार सम्भव बनाउँछ।', 'Easy'],
  ['Emergency triage sorts victims by:', 'आपतकालीन ट्रियाजले घाइतेहरूलाई केका आधारमा वर्गीकरण गर्छ?', ['Wealth', 'Severity & urgency of injury', 'Height', 'Age only'], ['सम्पत्ति', 'चोटको गम्भीरता र आवश्यकता', 'उचाइ', 'उमेर मात्र'], 1, 'Critical treatable patients receive immediate care.', 'गम्भीर घाइतेलाई पहिले उपचार दिइन्छ।', 'Medium'],
  ['Clear radio communication uses:', 'रेडियो सञ्चारमा स्पष्टताका लागि के आवश्यक छ?', ['Long stories', 'Brief, accurate & standardized phrases', 'Jokes', 'Whispering'], ['लामो कथा', 'संक्षिप्त, सटीक र मानक शब्दावली', 'ठट्टा', 'कानमा बोल्ने'], 1, 'Concise radio traffic prevents channel congestion.', 'संक्षिप्त र स्पष्ट सन्देशले गल्ती रोक्छ।', 'Easy'],
  ['Which compass direction is opposite to East?', 'पूर्व दिशाको ठीक विपरीत दिशा कुन हो?', ['North', 'South', 'West', 'Northeast'], ['उत्तर', 'दक्षिण', 'पश्चिम', 'उत्तर-पूर्व'], 2, 'East and West are 180° opposite.', 'पूर्व र पश्चिम विपरीत दिशा हुन्।', 'Easy'],
  ['What does CPR assist with in emergencies?', 'आपतकालमा CPR ले केमा सहयोग गर्छ?', ['Fracture casting', 'Maintaining circulation & breathing', 'Fever check', 'Eye exam'], ['हड्डी जोड्ने', 'रक्तसञ्चार र श्वासप्रश्वास कायम राख्न', 'ज्वरो नाप्ने', 'आँखा जाँच'], 1, 'CPR supports blood flow during cardiac arrest.', 'हृदयघातको बेला रक्तसञ्चार कायम राख्न मद्दत गर्छ।', 'Medium'],
  ['Integrity in public security means:', 'सुरक्षा सेवामा इमानदारिता भन्नाले के बुझिन्छ?', ['Cutting corners', 'Upholding duty, law & honesty', 'Personal gain', 'Bias'], ['छलफल टार्ने', 'कर्तव्य, कानून र सत्यनिष्ठाको पालना', 'व्यक्तिगत लाभ', 'पक्षपात'], 1, 'Public trust rests on ethical conduct.', 'नैतिक आचरणले संस्थाको विश्वसनीयता बढाउँछ।', 'Easy'],
  ['Which map element explains symbols?', 'नक्साका सङ्केतहरू कुन भागले व्याख्या गर्छ?', ['Scale', 'Legend / Key', 'Border', 'Title'], ['स्केल', 'सङ्केत सूची (Legend)', 'किनारा', 'शीर्षक'], 1, 'Legends define map symbols and colors.', 'लिजेन्डले नक्साका सङ्केतहरू बुझाउँछ।', 'Easy'],
  ['What is the purpose of regular drills?', 'नियमित अभ्यास (Drill) को उद्देश्य के हो?', ['Waste time', 'Build muscle memory & coordination', 'Avoid work', 'Noise'], ['समय खेर', 'छिटो प्रतिक्रिया र समन्वय विकास', 'काम छल्ने', 'हल्ला'], 1, 'Practice improves speed and calm execution.', 'अभ्यासले आपतकालीन तयारी सुदृढ गर्छ।', 'Easy'],
  ['Hydration is critical during long field marches because:', 'लामो मार्चमा पानी पिउनु किन जरुरी छ?', ['Style', 'Prevents dehydration & heat stress', 'Adds weight', 'No reason'], ['शैली', 'जलवियोजन र थकानबाट जोगाउन', 'भार थप्न', 'कारण छैन'], 1, 'Electrolytes and water sustain physical endurance.', 'पानीले शरीरको सन्तुलन र ऊर्जा कायम राख्छ।', 'Easy'],
  ['Respecting local communities helps security teams:', 'स्थानीय समुदायको सम्मान गर्नाले के फाइदा हुन्छ?', ['Tension', 'Better awareness & cooperation', 'Isolation', 'Fear'], ['तनाव', 'सही सूचना र जनसहयोग', 'एक्लोपन', 'डर'], 1, 'Strong community rapport aids early prevention.', 'समुदायसँगको समन्वयले रोकथाम बलियो बनाउँछ।', 'Easy'],
  ['What does PPE stand for in rescue operations?', 'उद्धार कार्यमा PPE को पूर्ण रूप के हो?', ['Personal Protective Equipment', 'Public Power Engine', 'Primary Patrol Entry', 'Post Point Error'], ['व्यक्तिगत सुरक्षा उपकरण', 'पब्लिक पावर इन्जिन', 'प्राइमरी पेट्रोल', 'पोस्ट पोइन्ट'], 0, 'Helmets, gloves, and vests protect rescuers.', 'हेल्मेट, पञ्जा आदि सुरक्षा उपकरण PPE हुन्।', 'Easy'],
  ['Which angle represents a right angle?', 'समकोण कति डिग्रीको हुन्छ?', ['45°', '60°', '90°', '180°'], ['४५°', '६०°', '९०°', '१८०°'], 2, 'A right angle measures 90 degrees.', 'समकोण ९०° को हुन्छ।', 'Easy'],
  ['Patrol logs should record:', 'गस्ती लगमा के अभिलेख गरिनुपर्छ?', ['Opinions only', 'Time, route, observations & actions', 'Gossip', 'Nothing'], ['राय मात्र', 'समय, मार्ग, अवलोकन र कारबाही', 'गफ', 'केही होइन'], 1, 'Factual logs ensure continuity between shifts.', 'तथ्यपरक अभिलेखले अर्को टोलीलाई सघाउँछ।', 'Easy'],
  ['Fire requires heat, fuel, and what third element?', 'आगो बल्न ताप, इन्धन र कुन तेस्रो तत्व चाहिन्छ?', ['Nitrogen', 'Oxygen', 'Neon', 'Argon'], ['नाइट्रोजन', 'अक्सिजन', 'नियन', 'आर्गन'], 1, 'The fire triangle consists of heat, fuel, and oxygen.', 'आगो त्रिकोण: ताप, इन्धन र अक्सिजन।', 'Easy'],
  ['Effective leadership combines:', 'प्रभावकारी नेतृत्वमा के संयोजन हुन्छ?', ['Anger & fear', 'Example, clarity & fairness', 'Silence only', 'Blame'], ['रिस र डर', 'उदाहरण, स्पष्टता र न्याय', 'मौनता मात्र', 'दोष'], 1, 'Leaders inspire trust through fair action.', 'निष्पक्ष आचरणले टिमको मनोबल बढाउँछ।', 'Easy'],
  ['First step before moving a suspected spine-injury victim:', 'मेरुदण्डमा चोटको शङ्का भएको घाइते सार्नुअघि के गर्नुपर्छ?', ['Run fast', 'Stabilize head/neck & wait for trained help', 'Lift by arms', 'Bend back'], ['दौडनु', 'टाउको/घाँटी स्थिर राखी प्रशिक्षित सहयोग पर्खनु', 'हात समातेर तान्नु', 'ढाड बङ्ग्याउनु'], 1, 'Improper movement worsens spinal trauma.', 'गलत तरिकाले सार्दा थप क्षति हुन सक्छ।', 'Medium'],
  ['Duty before self reflects:', 'आफूभन्दा कर्तव्य ठूलो मान्नुले के दर्शाउँछ?', ['Selfishness', 'Commitment to public service', 'Fear', 'Neglect'], ['स्वार्थ', 'जनसेवाप्रतिको प्रतिबद्धता', 'डर', 'बेवास्ता'], 1, 'Public service prioritizes collective safety.', 'राष्ट्र र नागरिकको सुरक्षालाई प्राथमिकता दिइन्छ।', 'Easy'],
];

const armyItems: TupleQ[] = [
  ['What is the motto of service linked to national sovereignty?', 'राष्ट्रिय सार्वभौमसत्ता रक्षाको मुख्य आधार के हो?', ['Division', 'Unity, discipline & patriotism', 'Indifference', 'Rivalry'], ['फूट', 'एकता, अनुशासन र देशभक्ति', 'उदासीनता', 'प्रतिद्वन्द्विता'], 1, 'Discipline, unity, and patriotism anchor defense forces.', 'एकता, अनुशासन र देशभक्ति सुरक्षा बलको आधार हो।', 'Easy'],
  ['Which organization leads major disaster rescue alongside civil bodies?', 'विपद् उद्धारमा नागरिक निकायसँगै कसले महत्वपूर्ण भूमिका खेल्छ?', ['Defense forces', 'Theaters', 'Shops', 'Cinemas'], ['सुरक्षा निकाय / सेना', 'सिनेमा हल', 'पसल', 'क्लब'], 0, 'Nepal Army regularly assists in disaster relief and rescue.', 'विपद् उद्धारमा नेपाली सेनाले प्रमुख सहयोग गर्छ।', 'Easy'],
  ['What does map scale 1:50,000 mean?', 'नक्साको स्केल १:५०,००० ले के जनाउँछ?', ['1 cm = 50 km', '1 unit on map = 50,000 units on ground', '50 maps total', 'No meaning'], ['१ सेमी = ५० किमी', 'नक्साको १ एकाइ = जमीनको ५०,००० एकाइ', '५० नक्सा', 'अर्थ छैन'], 1, 'Map scale relates map distance to real ground distance.', 'नक्सा दूरी र वास्तविक दूरीको अनुपात जनाउँछ।', 'Medium'],
  ['Contour lines on a topographic map connect points of equal:', 'स्थलाकृतिक नक्साका कन्टुर रेखाले समान के जोड्दछन्?', ['Temperature', 'Elevation', 'Population', 'Rainfall'], ['तापक्रम', 'उचाइ', 'जनसंख्या', 'वर्षा'], 1, 'Close contour lines indicate steep slopes.', 'कन्टुर रेखाले समान उचाइका स्थान जोड्छन्।', 'Medium'],
  ['Which cardinal direction does a magnetic compass needle point toward?', 'चुम्बकीय कम्पासको सुई कुन दिशातर्फ फर्किन्छ?', ['East', 'West', 'Magnetic North', 'South-East'], ['पूर्व', 'पश्चिम', 'चुम्बकीय उत्तर', 'दक्षिण-पूर्व'], 2, 'The compass needle aligns with Earth’s magnetic field.', 'कम्पासको सुईले चुम्बकीय उत्तर देखाउँछ।', 'Easy'],
  ['What is the SI unit of speed?', 'गतिको SI एकाइ के हो?', ['m/s', 'kg', 'N', 'J'], ['m/s', 'kg', 'N', 'J'], 0, 'Speed equals distance divided by time (m/s).', 'गति = दूरी / समय (मिटर प्रति सेकेन्ड)।', 'Easy'],
  ['Which planet is closest to the Sun?', 'सूर्यको सबैभन्दा नजिकको ग्रह कुन हो?', ['Venus', 'Mercury', 'Earth', 'Mars'], ['शुक्र', 'बुध', 'पृथ्वी', 'मङ्गल'], 1, 'Mercury orbits closest to the Sun.', 'बुध सूर्यको सबैभन्दा नजिकको ग्रह हो।', 'Easy'],
  ['Physical endurance training primarily strengthens:', 'सहनशीलता तालिमले मुख्यतया के बलियो बनाउँछ?', ['Cardiovascular & muscular stamina', 'Laziness', 'Dehydration', 'Fever'], ['मुटु र मांसपेशीको सहनशीलता', 'अल्छीपन', 'जलवियोजन', 'ज्वरो'], 0, 'Regular conditioning builds safe stamina.', 'नियमित तालिमले शारीरिक क्षमता बढाउँछ।', 'Easy'],
  ['What does UN peacekeeping promote?', 'संयुक्त राष्ट्रसंघीय शान्ति सेनाले के प्रवर्द्धन गर्छ?', ['Conflict', 'International peace & stability', 'Trade wars', 'Pollution'], ['द्वन्द्व', 'अन्तर्राष्ट्रिय शान्ति र स्थिरता', 'व्यापार युद्ध', 'प्रदूषण'], 1, 'Nepal is a long-standing contributor to UN peacekeeping.', 'नेपालले शान्ति स्थापनामा महत्वपूर्ण योगदान दिएको छ।', 'Easy'],
  ['Which document serves as the supreme law of Nepal?', 'नेपालको सर्वोच्च कानून कुन हो?', ['Notice', 'Constitution of Nepal', 'Circular', 'Memo'], ['सूचना', 'नेपालको संविधान', 'परिपत्र', 'ज्ञापन'], 1, 'All laws must conform to the Constitution.', 'संविधान देशको मूल कानून हो।', 'Easy'],
  ['Clear situational awareness means:', 'परिस्थितिजन्य सचेतना भन्नाले के बुझिन्छ?', ['Ignoring surroundings', 'Observing terrain, risks & team status', 'Sleeping on watch', 'Guessing'], ['वरिपरि नहेर्ने', 'भूगोल, जोखिम र टोलीको अवस्था बुझ्ने', 'ड्युटीमा सुत्ने', 'अनुमान'], 1, 'Awareness reduces surprise hazards in operations.', 'सचेतनाले जोखिम न्यूनीकरण गर्छ।', 'Easy'],
  ['Punctuality in military culture builds:', 'समयनिष्ठताले के निर्माण गर्छ?', ['Delay', 'Reliability & mutual respect', 'Conflict', 'Confusion'], ['ढिलाइ', 'विश्वसनीयता र सम्मान', 'विवाद', 'अन्योल'], 1, 'Being on time ensures synchronized team effort.', 'समयपालनाले टिमवर्क भरपर्दो बनाउँछ।', 'Easy'],
  ['Water purification in field camps prevents:', 'पानी शुद्धीकरणले के रोकथाम गर्छ?', ['Strength', 'Waterborne illnesses', 'Cleanliness', 'Energy'], ['तागत', 'पानीजन्य रोगहरू', 'सफाइ', 'ऊर्जा'], 1, 'Boiling or filtering removes harmful pathogens.', 'पानी उमाल्दा वा छान्दा रोगको जोखिम घट्छ।', 'Easy'],
  ['Which gas do humans need to inhale to survive?', 'मानिसलाई बाँच्न श्वास फेर्दा कुन ग्यास चाहिन्छ?', ['Oxygen', 'Nitrogen', 'Carbon monoxide', 'Helium'], ['अक्सिजन', 'नाइट्रोजन', 'कार्बन मोनोअक्साइड', 'हिलियम'], 0, 'Cellular respiration requires oxygen.', 'मानव शरीरको श्वसनमा अक्सिजन आवश्यक हुन्छ।', 'Easy'],
  ['Which mountain range runs across northern Nepal?', 'नेपालको उत्तरी भागमा कुन पर्वत श्रृंखला फैलिएको छ?', ['Andes', 'Himalayas', 'Alps', 'Rockies'], ['एन्डिज', 'हिमालय', 'आल्प्स', 'रकी'], 1, 'The Himalayas form Nepal’s northern barrier.', 'हिमालय पर्वत श्रृंखला नेपालको उत्तरमा छ।', 'Easy'],
  ['Team morale stays high when leaders practice:', 'नेतृत्वले के गर्दा टोलीको मनोबल उच्च रहन्छ?', ['Fairness & clear goals', 'Favoritism', 'Harsh silence', 'Broken promises'], ['निष्पक्षता र स्पष्ट लक्ष्य', 'पक्षपात', 'कठोर मौनता', 'वाचा भङ्ग'], 0, 'Fairness and care strengthen cohesion.', 'न्याय र स्पष्ट लक्ष्यले मनोबल बढाउँछ।', 'Easy'],
  ['What is the sum of interior angles of a triangle?', 'त्रिभुजका भित्री कोणहरूको योगफल कति हुन्छ?', ['90°', '180°', '270°', '360°'], ['९०°', '१८०°', '२७०°', '३६०°'], 1, 'Every Euclidean triangle sums to 180°.', 'त्रिभुजका भित्री कोणको योगफल १८०° हुन्छ।', 'Easy'],
  ['What does "Logistics" manage in field operations?', 'फिल्ड कार्यमा रसद व्यवस्थापन (Logistics) ले के हेर्छ?', ['Supplies, transport & shelter', 'Weather creation', 'Poetry', 'Painting'], ['आपूर्ति, यातायात र बसोबास', 'मौसम बनाउने', 'कविता', 'चित्र'], 0, 'Reliable logistics sustain every mission.', 'सफल अभियानका लागि आपूर्ति र यातायात अनिवार्य हुन्छ।', 'Easy'],
  ['Basic environmental stewardship includes:', 'वातावरण संरक्षणमा के पर्दछ?', ['Littering', 'Proper waste management & tree care', 'Polluting rivers', 'Deforestation'], ['फोहोर फाल्ने', 'फोहोर व्यवस्थापन र वृक्षारोपण', 'नदी प्रदूषित', 'वन विनाश'], 1, 'Protecting forests and water safeguards communities.', 'वन र पानी जोगाउनु सबैको कर्तव्य हो।', 'Easy'],
  ['How many seconds are in 2 minutes?', '२ मिनेटमा कति सेकेन्ड हुन्छन्?', ['60', '90', '120', '180'], ['६०', '९०', '१२०', '१८०'], 2, '2 × 60 = 120 seconds.', '२ × ६० = १२० सेकेन्ड।', 'Easy'],
];

const shikshakItems: TupleQ[] = [
  ['Which body conducts permanent teacher recruitment exams in Nepal?', 'नेपालमा स्थायी शिक्षक पदपूर्तिको परीक्षा कुन निकायले लिन्छ?', ['PSC', 'Teacher Service Commission (TSC)', 'NRB', 'Tribhuvan University'], ['लोक सेवा आयोग', 'शिक्षक सेवा आयोग (TSC)', 'नेपाल राष्ट्र बैंक', 'त्रिभुवन विश्वविद्यालय'], 1, 'TSC (Shikshak Sewa Aayog) conducts teaching license and recruitment exams.', 'शिक्षक सेवा आयोगले लाइसेन्स र स्थायी शिक्षक परीक्षा लिन्छ।', 'Easy'],
  ['What is formative evaluation?', 'निर्माणात्मक मूल्याङ्कन भन्नाले के बुझिन्छ?', ['Only final year grading', 'Ongoing assessment during learning', 'Hiring interview', 'Building inspection'], ['वर्षान्त नतिजा मात्र', 'सिकाइको क्रममा निरन्तर मूल्याङ्कन', 'भर्ना अन्तर्वार्ता', 'भवन निरीक्षण'], 1, 'Formative evaluation gives continuous feedback to improve teaching and learning.', 'निर्माणात्मक मूल्याङ्कनले सिकाइ सुधारका लागि पृष्ठपोषण दिन्छ।', 'Easy'],
  ['What is summative evaluation?', 'निर्णयात्मक मूल्याङ्कनको मुख्य उद्देश्य के हो?', ['Daily warm-up', 'Measuring overall achievement at end of term', 'Seating plan', 'Attendance count'], ['दैनिक अभ्यास', 'सत्र अन्त्यमा समग्र उपलब्धि मापन', 'बस्ने व्यवस्था', 'हाजिरी गणना'], 1, 'Summative assessment summarizes student mastery after instruction.', 'निर्णयात्मक मूल्याङ्कनले अन्तिम उपलब्धि मापन गर्छ।', 'Easy'],
  ['Child-centered teaching primarily emphasizes:', 'बालकेन्द्रित शिक्षणले मुख्यतया केमा जोड दिन्छ?', ['Teacher lecturing only', 'Active learner participation', 'Memorization without meaning', 'Silence'], ['शिक्षकको व्याख्यान मात्र', 'विद्यार्थीको सक्रिय सहभागिता', 'अर्थबिना रटान', 'मौनता'], 1, 'Learners construct understanding best through active engagement.', 'बालकेन्द्रित विधिमा विद्यार्थी सक्रिय सहभागी हुन्छन्।', 'Easy'],
  ['What is the first step in preparing a lesson plan?', 'पाठ योजना निर्माणको पहिलो चरण कुन हो?', ['Homework', 'Setting clear learning objectives', 'Final exam', 'Closing bell'], ['गृहकार्य', 'स्पष्ट सिकाइ उद्देश्य निर्धारण', 'अन्तिम परीक्षा', 'बिदा घण्टी'], 1, 'Objectives guide methods, materials, and evaluation.', 'सिकाइ उद्देश्यले शिक्षण र मूल्याङ्कनको दिशा दिन्छ।', 'Easy'],
  ['Which taxonomy classifies educational learning objectives?', 'शैक्षिक उद्देश्यको वर्गीकरण कुन सिद्धान्तले गर्छ?', ['Ohm’s Law', 'Bloom’s Taxonomy', 'Boyle’s Law', 'Newton’s Laws'], ['ओमको नियम', 'ब्लुमको वर्गीकरण', 'बोयलको नियम', 'न्युटनका नियम'], 1, 'Bloom’s Taxonomy organizes cognitive, affective, and psychomotor goals.', 'ब्लुमको वर्गीकरणले संज्ञानात्मक, भावनात्मक र क्रियात्मक उद्देश्य छुट्ट्याउँछ।', 'Medium'],
  ['Inclusive education means:', 'समावेशी शिक्षा भन्नाले के बुझिन्छ?', ['Separating students forever', 'Educating diverse learners together equitably', 'Excluding rural youth', 'Teaching one language only'], ['विद्यार्थी अलग राख्ने', 'सबै विविधतायुक्त विद्यार्थीलाई समान अवसर सहित सिकाउने', 'ग्रामीणलाई बाहिर राख्ने', 'एक भाषा मात्र'], 1, 'Inclusive classrooms accommodate diverse abilities and backgrounds.', 'समावेशी शिक्षाले सबै बालबालिकालाई समान अवसर दिन्छ।', 'Easy'],
  ['Intrinsic motivation comes from:', 'आन्तरिक उत्प्रेरणा कहाँबाट आउँछ?', ['Punishment', 'Personal curiosity & enjoyment of learning', 'Cash bribes', 'Fear'], ['सजाय', 'सिकाइप्रतिको रुचि र जिज्ञासा', 'पैसा', 'डर'], 1, 'Intrinsic motivation sustains deeper, long-term learning.', 'आन्तरिक उत्प्रेरणाले दिगो सिकाइ विकास गर्छ।', 'Easy'],
  ['A reliable test produces:', 'विश्वसनीय परीक्षा (Reliability) ले के सुनिश्चित गर्छ?', ['Random scores', 'Consistent results over repeated trials', 'Only hard items', 'Zero variance'], ['अनिश्चित अंक', 'दोहोर्याएर नाप्दा समान/स्थिर नतिजा', 'कठिन प्रश्न मात्र', 'शून्य फरक'], 1, 'Reliability reflects measurement consistency.', 'विश्वसनीयताले स्थिर र एकरूप नतिजा जनाउँछ।', 'Medium'],
  ['A valid test actually measures:', 'वैध परीक्षा (Validity) ले के जाँच गर्छ?', ['Unrelated trivia', 'What it is intended to measure', 'Handwriting beauty only', 'Paper color'], ['असम्बन्धित विषय', 'मापन गर्न चाहेको वास्तविक उद्देश्य/दक्षता', 'हस्तलेखन मात्र', 'कागजको रङ्ग'], 1, 'Validity ensures alignment between objectives and test items.', 'वैधताले उद्देश्य अनुरूप मापन भएको पुष्टि गर्छ।', 'Medium'],
  ['What does ICT stand for in education?', 'शिक्षामा ICT को पूर्ण रूप के हो?', ['Internal Class Test', 'Information & Communication Technology', 'Ideal Child Training', 'Indian Curriculum Text'], ['आन्तरिक परीक्षा', 'सूचना तथा सञ्चार प्रविधि', 'आदर्श तालिम', 'पाठ्यपुस्तक'], 1, 'ICT integrates digital tools into teaching and administration.', 'ICT ले शिक्षणमा डिजिटल प्रविधि समावेश गर्छ।', 'Easy'],
  ['Which school structure covers Grades 1–8 in Nepal?', 'नेपालमा कक्षा १–८ कुन तह अन्तर्गत पर्दछ?', ['Secondary', 'Basic Level (Aadharbhut)', 'University', 'Technical Diploma'], ['माध्यमिक', 'आधारभूत तह', 'विश्वविद्यालय', 'प्राविधिक डिप्लोमा'], 1, 'Basic Education covers Grades 1–8; Secondary covers Grades 9–12.', 'कक्षा १–८ आधारभूत र कक्षा ९–१२ माध्यमिक तह हो।', 'Easy'],
  ['Effective classroom management starts with:', 'प्रभावकारी कक्षाकोठा व्यवस्थापनको आधार के हो?', ['Harsh shouting', 'Clear expectations, respect & engaging routines', 'Ignoring students', 'Random rules'], ['कराउने', 'स्पष्ट अपेक्षा, सम्मान र आकर्षक अभ्यास', 'बेवास्ता', 'अनियमित नियम'], 1, 'Positive structure prevents disruptions before they start.', 'सकारात्मक वातावरण र स्पष्ट नियमले कक्षा व्यवस्थित हुन्छ।', 'Easy'],
  ['Diagnostic testing helps teachers identify:', 'निदानात्मक परीक्षणले शिक्षकलाई के पत्ता लगाउन सघाउँछ?', ['Teacher salary', 'Specific learning gaps and difficulties', 'Holiday dates', 'School rent'], ['शिक्षकको तलब', 'विद्यार्थीका विशेष सिकाइ कठिनाइ र कमजोरी', 'बिदा मिति', 'भाडा'], 1, 'Diagnostic tests pinpoint where remedial support is needed.', 'कमजोरी पहिचान गरी उपचारात्मक शिक्षण गरिन्छ।', 'Medium'],
  ['Scaffolding in Vygotsky’s theory means:', 'भाइगोत्स्कीको सिद्धान्तमा स्काफोल्डिङ भन्नाले के बुझिन्छ?', ['Permanent dependency', 'Temporary guided support removed as learner grows', 'Removing books', 'Exam ban'], ['स्थायी निर्भरता', 'सिकाइ अनुसार बिस्तारै घटाइने अस्थायी सहयोग', 'किताब हटाउने', 'परीक्षा रोक'], 1, 'Scaffolding supports learners within their Zone of Proximal Development.', 'विद्यार्थी आत्मनिर्भर नहुन्जेल दिइने अस्थायी मार्गदर्शन हो।', 'Hard'],
  ['A teaching license in Nepal is required for:', 'नेपालमा अध्यापन अनुमति पत्र (लाइसेन्स) केका लागि आवश्यक हुन्छ?', ['Driving buses', 'Competing in permanent TSC teacher exams', 'Opening a bank', 'Importing goods'], ['सवारी चलाउन', 'स्थायी शिक्षक परीक्षामा सहभागी हुन', 'बैंक खोल्न', 'व्यापार गर्न'], 1, 'Candidates must hold a valid Teaching License from TSC.', 'शिक्षक सेवा आयोगको परीक्षाका लागि लाइसेन्स अनिवार्य छ।', 'Easy'],
  ['Continuous Assessment System (CAS) aims to:', 'निरन्तर विद्यार्थी मूल्याङ्कन (CAS) को लक्ष्य के हो?', ['Punish slow learners', 'Track & support progress without exam fear', 'Cut school days', 'Eliminate feedback'], ['सजाय दिने', 'डररहित ढंगले निरन्तर सिकाइ ट्र्याक र सुधार गर्ने', 'दिन घटाउने', 'पृष्ठपोषण रोक्ने'], 1, 'CAS emphasizes regular observation and remedial care.', 'CAS ले नियमित सुधार र विद्यार्थी सहयोगमा जोड दिन्छ।', 'Medium'],
  ['Which quality makes feedback effective for students?', 'विद्यार्थीका लागि प्रभावकारी पृष्ठपोषण कस्तो हुनुपर्छ?', ['Vague & late', 'Timely, specific & constructive', 'Harsh & public', 'Only numbers'], ['अस्पष्ट र ढिलो', 'समयसापेक्ष, स्पष्ट र रचनात्मक', 'कठोर र सार्वजनिक', 'अंक मात्र'], 1, 'Actionable feedback shows learners what to improve next.', 'स्पष्ट र रचनात्मक सुझावबाट सिकाइ छिटो सुध्रन्छ।', 'Easy'],
  ['Curriculum vs. Syllabus: which is broader?', 'पाठ्यक्रम (Curriculum) र पाठ्यांश (Syllabus) मध्ये कुन व्यापक हुन्छ?', ['Syllabus', 'Curriculum', 'Both identical', 'Neither'], ['पाठ्यांश', 'पाठ्यक्रम', 'दुवै समान', 'कुनै होइन'], 1, 'Curriculum covers total planned experiences; syllabus lists subject topics.', 'पाठ्यक्रमले समग्र शैक्षिक अनुभव समेट्छ।', 'Easy'],
  ['Reflective teaching means a teacher:', 'चिन्तनशील शिक्षण (Reflective Teaching) मा शिक्षकले के गर्छ?', ['Repeats identically forever', 'Reviews own lessons to continuously improve', 'Never asks feedback', 'Skips planning'], ['उही दोहोर्याउँछ', 'आफ्नो शिक्षणको समीक्षा गरी सुधार गर्छ', 'पृष्ठपोषण लिँदैन', 'योजना बनाउँदैन'], 1, 'Reflection strengthens instructional effectiveness over time.', 'नियमित स्व-मूल्याङ्कनले शिक्षण गुणस्तर सुधार्छ।', 'Medium'],
];

const generatedGK: DemoQuestion[] = getGeneratedGK();
const generatedIQ: DemoQuestion[] = getGeneratedIQ();

export const demoQuestionBank: DemoQuestion[] = [
  ...buildCategory('gk', 'gk_01', gkItems),
  ...generatedGK,
  ...buildCategory('iq', 'iq_01', iqItems),
  ...generatedIQ,
  ...buildCategory('loksewa', 'con_01', loksewaItems),
  ...buildCategory('banking', 'bk_01', bankingItems),
  ...buildCategory('shikshak', 'ed_01', shikshakItems),
  ...buildCategory('nepal_police', 'sec_nepal_police_org', policeItems),
  ...buildCategory('armed_police_force', 'sec_armed_police_force_org', apfItems),
  ...buildCategory('nepal_army', 'sec_nepal_army_org', armyItems),
];

export const questionBankStats = {
  total: demoQuestionBank.length,
  gk: demoQuestionBank.filter((q) => q.category === 'gk').length,
  iq: demoQuestionBank.filter((q) => q.category === 'iq').length,
  loksewa: demoQuestionBank.filter((q) => q.category === 'loksewa').length,
  banking: demoQuestionBank.filter((q) => q.category === 'banking').length,
  shikshak: demoQuestionBank.filter((q) => q.category === 'shikshak').length,
  security: demoQuestionBank.filter((q) =>
    ['nepal_police', 'armed_police_force', 'nepal_army'].includes(q.category)
  ).length,
};

/**
 * Deterministic Daily Quiz selector (10 GK + 10 IQ = 20 bilingual questions per calendar day).
 */
export function getDailyQuizQuestions(dateKey: string): DemoQuestion[] {
  const seed = Array.from(dateKey).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) >>> 0;
  const gkPool = demoQuestionBank.filter((q) => q.category === 'gk');
  const iqPool = demoQuestionBank.filter((q) => q.category === 'iq');
  const pick = (pool: DemoQuestion[], count: number, offset: number): DemoQuestion[] => {
    const out: DemoQuestion[] = [];
    const seen = new Set<string>();
    const stride = 73;
    let idx = (seed + offset) % pool.length;
    while (out.length < Math.min(count, pool.length)) {
      const q = pool[idx];
      if (!seen.has(q.id)) {
        seen.add(q.id);
        out.push(q);
      }
      idx = (idx + stride) % pool.length;
    }
    return out;
  };
  return [...pick(gkPool, 10, 17), ...pick(iqPool, 10, 41)];
}

