// Quiz question bank. Each question has bilingual prompt/options so the
// Quiz page can render in whichever language is active.

const quizQuestionBank = [
  {
    id: 'q1',
    question: {
      en: 'Which Article guarantees the Right to Equality before the law?',
      mr: 'कायद्यासमोर समानतेच्या अधिकाराची हमी कोणते कलम देते?',
    },
    options: [
      { en: 'Article 14', mr: 'कलम १४' },
      { en: 'Article 19', mr: 'कलम १९' },
      { en: 'Article 21', mr: 'कलम २१' },
      { en: 'Article 32', mr: 'कलम ३२' },
    ],
    correctIndex: 0,
    resource: { to: '/article/14', en: 'Review Article 14', mr: 'कलम १४ चा अभ्यास करा' },
  },
  {
    id: 'q2',
    question: {
      en: 'Which Article is known as the "heart and soul" of the Constitution?',
      mr: 'संविधानाचा "आत्मा" कोणते कलम मानले जाते?',
    },
    options: [
      { en: 'Article 21', mr: 'कलम २१' },
      { en: 'Article 32', mr: 'कलम ३२' },
      { en: 'Article 14', mr: 'कलम १४' },
      { en: 'Article 356', mr: 'कलम ३५६' },
    ],
    correctIndex: 1,
    resource: { to: '/article/32', en: 'Review Article 32', mr: 'कलम ३२ चा अभ्यास करा' },
  },
  {
    id: 'q3',
    question: {
      en: 'The Right to Education is covered under which Article?',
      mr: 'शिक्षणाचा अधिकार कोणत्या कलमाखाली येतो?',
    },
    options: [
      { en: 'Article 19', mr: 'कलम १९' },
      { en: 'Article 21A', mr: 'कलम २१अ' },
      { en: 'Article 29', mr: 'कलम २९' },
      { en: 'Article 45', mr: 'कलम ४५' },
    ],
    correctIndex: 1,
    resource: { to: '/article/21A', en: 'Review Article 21A', mr: 'कलम २१अ चा अभ्यास करा' },
  },
  {
    id: 'q4',
    question: {
      en: 'Fundamental Duties were added to the Constitution by which Amendment?',
      mr: 'मूलभूत कर्तव्ये कोणत्या दुरुस्तीने संविधानात समाविष्ट करण्यात आली?',
    },
    options: [
      { en: '1st Amendment', mr: 'पहिली दुरुस्ती' },
      { en: '42nd Amendment', mr: '४२वी दुरुस्ती' },
      { en: '44th Amendment', mr: '४४वी दुरुस्ती' },
      { en: '73rd Amendment', mr: '७३वी दुरुस्ती' },
    ],
    correctIndex: 1,
    resource: { to: '/article/51A', en: 'Review Article 51A', mr: 'कलम ५१अ चा अभ्यास करा' },
  },
  {
    id: 'q5',
    question: {
      en: 'Which part of the Constitution contains the Directive Principles of State Policy?',
      mr: 'संविधानाच्या कोणत्या भागात राज्याच्या धोरणाची मार्गदर्शक तत्त्वे आहेत?',
    },
    options: [
      { en: 'Part III', mr: 'भाग ३' },
      { en: 'Part IV', mr: 'भाग ४' },
      { en: 'Part V', mr: 'भाग ५' },
      { en: 'Part IV-A', mr: 'भाग ४-अ' },
    ],
    correctIndex: 1,
    resource: { to: '/directive-principles', en: 'Review the Directive Principles guide', mr: 'मार्गदर्शक तत्त्वांचे मार्गदर्शन वाचा' },
  },
  {
    id: 'q6',
    question: {
      en: 'Who is regarded as the chief architect of the Indian Constitution?',
      mr: 'भारतीय संविधानाचे प्रमुख शिल्पकार म्हणून कोणाला ओळखले जाते?',
    },
    options: [
      { en: 'Jawaharlal Nehru', mr: 'जवाहरलाल नेहरू' },
      { en: 'B. R. Ambedkar', mr: 'बाबासाहेब आंबेडकर' },
      { en: 'Sardar Patel', mr: 'सरदार पटेल' },
      { en: 'Rajendra Prasad', mr: 'राजेंद्र प्रसाद' },
    ],
    correctIndex: 1,
  },
  {
    id: 'q7',
    question: {
      en: 'The 101st Amendment introduced which major tax reform?',
      mr: '१०१व्या दुरुस्तीने कोणती मोठी कर सुधारणा लागू केली?',
    },
    options: [
      { en: 'Income Tax', mr: 'आयकर' },
      { en: 'GST', mr: 'जीएसटी' },
      { en: 'Wealth Tax', mr: 'संपत्ती कर' },
      { en: 'Service Tax', mr: 'सेवा कर' },
    ],
    correctIndex: 1,
    resource: { to: '/amendments', en: 'Review the selected amendments', mr: 'निवडक घटनादुरुस्त्या पाहा' },
  },
  {
    id: 'q8',
    question: {
      en: 'A national Emergency can be proclaimed under which Article?',
      mr: 'राष्ट्रीय आणीबाणी कोणत्या कलमाखाली जाहीर केली जाऊ शकते?',
    },
    options: [
      { en: 'Article 352', mr: 'कलम ३५२' },
      { en: 'Article 356', mr: 'कलम ३५६' },
      { en: 'Article 360', mr: 'कलम ३६०' },
      { en: 'Article 370', mr: 'कलम ३७०' },
    ],
    correctIndex: 0,
    resource: { to: '/article/352', en: 'Review Article 352', mr: 'कलम ३५२ चा अभ्यास करा' },
  },
  {
    id: 'q9',
    topic: 'Preamble',
    question: { en: 'Whose authority is expressed by the opening words of the Preamble?', mr: 'प्रस्तावनेतील सुरुवातीचे शब्द कोणाचा अधिकार व्यक्त करतात?' },
    options: [
      { en: 'The people of India', mr: 'भारताचे लोक' },
      { en: 'The Union Cabinet', mr: 'केंद्रीय मंत्रिमंडळ' },
      { en: 'The Supreme Court', mr: 'सर्वोच्च न्यायालय' },
      { en: 'The Constituent Assembly alone', mr: 'केवळ संविधान सभा' },
    ],
    correctIndex: 0,
    explanation: { en: 'The Preamble begins “We, the People of India,” identifying the people as the source from which the Constitution derives its authority.', mr: 'प्रस्तावनेची सुरुवात “आम्ही, भारताचे लोक” अशी होते. संविधानाच्या अधिकाराचा स्रोत लोक आहेत, हे त्यातून व्यक्त होते.' },
    resource: { to: '/preamble', en: 'Read the Preamble guide', mr: 'प्रस्तावनेचा अभ्यास करा' },
  },
  {
    id: 'q10',
    topic: 'Fundamental Rights',
    question: { en: 'Which clause of Article 20 protects an accused person from compelled self-incrimination?', mr: 'स्वतःविरुद्ध साक्ष देण्याची सक्ती होऊ नये, हे संरक्षण अनुच्छेद २० च्या कोणत्या खंडात आहे?' },
    options: [
      { en: 'Article 20(1)', mr: 'अनुच्छेद २०(१)' },
      { en: 'Article 20(2)', mr: 'अनुच्छेद २०(२)' },
      { en: 'Article 20(3)', mr: 'अनुच्छेद २०(३)' },
      { en: 'Article 21', mr: 'अनुच्छेद २१' },
    ],
    correctIndex: 2,
    explanation: { en: 'Article 20(3) states that no person accused of an offence shall be compelled to be a witness against themselves.', mr: 'अनुच्छेद २०(३) नुसार गुन्ह्याचा आरोप असलेल्या व्यक्तीला स्वतःविरुद्ध साक्ष देण्यास भाग पाडता येत नाही.' },
    resource: { to: '/article/20', en: 'Review Article 20', mr: 'अनुच्छेद २० वाचा' },
  },
  {
    id: 'q11',
    topic: 'Right against Exploitation',
    question: { en: 'Article 24 prohibits employing a child below fourteen in which settings?', mr: 'अनुच्छेद २४ नुसार चौदा वर्षांखालील बालकाला कोणत्या ठिकाणी कामावर ठेवण्यास मनाई आहे?' },
    options: [
      { en: 'Factories, mines or other hazardous employment', mr: 'कारखाने, खाणी किंवा इतर धोकादायक रोजगार' },
      { en: 'Every form of education', mr: 'शिक्षणाच्या प्रत्येक प्रकारात' },
      { en: 'Only government offices', mr: 'फक्त सरकारी कार्यालयांमध्ये' },
      { en: 'Only agricultural work', mr: 'फक्त शेतीच्या कामात' },
    ],
    correctIndex: 0,
    explanation: { en: 'The constitutional text names factories, mines and other hazardous employment; statutory child-labour rules provide additional detail.', mr: 'घटनात्मक मजकुरात कारखाने, खाणी आणि इतर धोकादायक रोजगारांचा उल्लेख आहे; बालमजुरीविषयक कायदे अधिक तपशील देतात.' },
    resource: { to: '/article/24', en: 'Review Article 24', mr: 'अनुच्छेद २४ वाचा' },
  },
  {
    id: 'q12',
    topic: 'Directive Principles',
    question: { en: 'What does Article 37 say about the Directive Principles in Part IV?', mr: 'भाग IV मधील राज्याच्या मार्गदर्शक तत्त्वांबद्दल अनुच्छेद ३७ काय सांगतो?' },
    options: [
      { en: 'They are enforceable by every court', mr: 'ती प्रत्येक न्यायालयात अंमलबजावणीयोग्य आहेत' },
      { en: 'They are not court-enforceable but are fundamental in governance', mr: 'ती न्यायालयात अंमलबजावणीयोग्य नाहीत, पण शासनात मूलभूत आहेत' },
      { en: 'They apply only during an Emergency', mr: 'ती फक्त आणीबाणीच्या काळात लागू होतात' },
      { en: 'They replace Fundamental Rights', mr: 'ती मूलभूत हक्कांची जागा घेतात' },
    ],
    correctIndex: 1,
    explanation: { en: 'Article 37 says the Directive Principles are not enforceable by any court, while also describing them as fundamental in the governance of the country.', mr: 'अनुच्छेद ३७ नुसार ही तत्त्वे कोणत्याही न्यायालयाद्वारे अंमलबजावणीयोग्य नाहीत; तरीही देशाच्या शासनात ती मूलभूत आहेत.' },
    resource: { to: '/directive-principles', en: 'Review the Directive Principles guide', mr: 'राज्याच्या मार्गदर्शक तत्त्वांचा अभ्यास करा' },
  },
]

const quizExplanations = {
  q1: { en: 'Article 14 guarantees equality before the law and equal protection of the laws to every person within India.', mr: 'अनुच्छेद १४ भारतातील प्रत्येक व्यक्तीला कायद्यापुढील समानता आणि कायद्यांचे समान संरक्षण देतो.' },
  q2: { en: 'Dr. B. R. Ambedkar described Article 32 as the Constitution’s heart and soul because it provides a remedy for enforcing Fundamental Rights.', mr: 'मूलभूत हक्कांच्या अंमलबजावणीसाठी उपाय देत असल्यामुळे डॉ. बाबासाहेब आंबेडकरांनी अनुच्छेद ३२ ला संविधानाचे हृदय आणि आत्मा म्हटले.' },
  q3: { en: 'Article 21A provides free and compulsory education for children aged six to fourteen, as provided by law.', mr: 'अनुच्छेद २१A नुसार सहा ते चौदा वर्षे वयोगटातील बालकांना कायद्यानुसार मोफत आणि सक्तीचे शिक्षण दिले जाते.' },
  q4: { en: 'The Forty-second Amendment Act, 1976 inserted Part IVA and the first ten Fundamental Duties; the Eighty-sixth Amendment later added clause (k).', mr: '४२व्या घटनादुरुस्ती अधिनियम, १९७६ ने भाग IVA आणि पहिली दहा मूलभूत कर्तव्ये समाविष्ट केली; ८६व्या दुरुस्तीने नंतर खंड (k) जोडला.' },
  q5: { en: 'The Directive Principles of State Policy are in Part IV, which runs from Articles 36 to 51, including inserted provisions.', mr: 'राज्याच्या धोरणाची मार्गदर्शक तत्त्वे भाग IV मध्ये आहेत. हा भाग अनुच्छेद ३६ ते ५१ पर्यंत आहे.' },
  q6: { en: 'B. R. Ambedkar chaired the Drafting Committee; “chief architect” is a common description rather than a constitutional office.', mr: 'डॉ. बाबासाहेब आंबेडकर हे मसुदा समितीचे अध्यक्ष होते. “प्रमुख शिल्पकार” हे प्रचलित वर्णन आहे, घटनात्मक पद नाही.' },
  q7: { en: 'The 101st Amendment created the constitutional framework for the Goods and Services Tax (GST).', mr: '१०१व्या घटनादुरुस्तीने वस्तू आणि सेवा करासाठी (GST) घटनात्मक चौकट तयार केली.' },
  q8: { en: 'Article 352 governs a National Emergency proclaimed on grounds stated in the Constitution.', mr: 'संविधानात नमूद केलेल्या कारणांवर राष्ट्रीय आणीबाणी जाहीर करण्याची तरतूद अनुच्छेद ३५२ मध्ये आहे.' },
}

export const quizData = quizQuestionBank.map((question) => ({
  ...question,
  explanation: question.explanation || quizExplanations[question.id],
}))
