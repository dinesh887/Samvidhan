import { rightBySlug } from './fundamentalRights.js'
import { amendments } from './amendments.js'

export const siteConfig = {
  name: 'MySamvidhan',
  url: 'https://www.mysamvidhan.in',
  defaultTitle: 'MySamvidhan | Understand the Constitution of India',
  defaultDescription: 'Understand the Constitution of India with simple explanations in English and Marathi.',
}

export const seoRoutes = {
  '/': { title: { en: siteConfig.defaultTitle, mr: 'संविधान | भारताचे संविधान समजून घ्या' }, description: { en: siteConfig.defaultDescription, mr: 'भारतीय संविधान, कलमे, मूलभूत अधिकार, कर्तव्ये आणि दुरुस्त्या सोप्या भाषेत समजून घ्या.' }, priority: '1.0', changefreq: 'weekly' },
  '/articles': { title: { en: 'Selected Constitutional Article Explanations | Samvidhan', mr: 'निवडक संवैधानिक कलमांची स्पष्टीकरणे | संविधान' }, description: { en: 'Search a selection of Indian Constitution Articles and read clear, simplified explanations in English and Marathi.', mr: 'भारतीय संविधानातील निवडक कलमे शोधा आणि मराठी व इंग्रजीत सोपी स्पष्टीकरणे वाचा.' }, priority: '0.9', changefreq: 'weekly' },
  '/current-affairs': { title: { en: 'Current Affairs | Indian Constitution & Polity | MySamvidhan', mr: 'चालू घडामोडी | भारतीय संविधान आणि राज्यशास्त्र | MySamvidhan' }, description: { en: 'Read current affairs and important developments related to the Indian Constitution, polity and Supreme Court in simple language.', mr: 'भारतीय संविधान, राज्यशास्त्र आणि सर्वोच्च न्यायालयाशी संबंधित चालू घडामोडी सोप्या भाषेत वाचा.' }, priority: '0.9', changefreq: 'daily' },
  '/search': { title: { en: 'Search MySamvidhan', mr: 'MySamvidhan वर शोधा' }, description: { en: 'Search constitutional articles, rights, duties, amendments, current affairs and learning content.', mr: 'संविधानातील कलमे, हक्क, कर्तव्ये, घटनादुरुस्त्या, चालू घडामोडी आणि शैक्षणिक मजकूर शोधा.' }, indexable: false },
  '/fundamental-rights': { title: { en: 'Fundamental Rights | Samvidhan', mr: 'मूलभूत अधिकार | संविधान' }, description: { en: 'Understand the Fundamental Rights guaranteed by the Constitution of India.', mr: 'भारतीय संविधानाने दिलेले मूलभूत अधिकार समजून घ्या.' }, priority: '0.8', changefreq: 'monthly' },
  '/fundamental-duties': { title: { en: 'Fundamental Duties | Samvidhan', mr: 'मूलभूत कर्तव्ये | संविधान' }, description: { en: 'Learn the Fundamental Duties of citizens of India.', mr: 'भारताच्या नागरिकांची मूलभूत कर्तव्ये जाणून घ्या.' }, priority: '0.8', changefreq: 'monthly' },
  '/preamble': { title: { en: 'The Preamble of the Indian Constitution: Meaning and Values | MySamvidhan', mr: 'भारतीय संविधानाची प्रस्तावना: अर्थ आणि मूल्ये | MySamvidhan' }, description: { en: 'Read the Preamble of the Constitution of India and explore its constitutional values, meaning and history.', mr: 'भारतीय संविधानाची प्रस्तावना वाचा आणि तिची घटनात्मक मूल्ये, अर्थ व इतिहास समजून घ्या.' }, priority: '0.8', changefreq: 'monthly' },
  '/directive-principles': { title: { en: 'Directive Principles of State Policy | Samvidhan', mr: 'राज्याच्या धोरणाची मार्गदर्शक तत्त्वे | संविधान' }, description: { en: 'Explore the Directive Principles that guide governance and public policy.', mr: 'शासन आणि सार्वजनिक धोरणाला दिशा देणारी मार्गदर्शक तत्त्वे जाणून घ्या.' }, priority: '0.8', changefreq: 'monthly' },
  '/amendments': { title: { en: 'Constitutional Amendments | Samvidhan', mr: 'संविधान दुरुस्त्या | संविधान' }, description: { en: "Study important Constitutional Amendments and how India's Constitution has evolved.", mr: 'महत्त्वाच्या संविधान दुरुस्त्या आणि संविधानातील बदलांचा अभ्यास करा.' }, priority: '0.8', changefreq: 'monthly' },
  '/quiz': { title: { en: 'Constitution Quiz | Samvidhan', mr: 'संविधान प्रश्नमंजुषा | संविधान' }, description: { en: 'Test your knowledge of the Constitution of India with a free quiz.', mr: 'मोफत प्रश्नमंजुषेद्वारे भारतीय संविधानाचे तुमचे ज्ञान तपासा.' }, priority: '0.7', changefreq: 'monthly' },
  '/faq': { title: { en: 'Indian Constitution FAQs | Frequently Asked Questions – Samvidhan', mr: 'भारतीय संविधान FAQ | वारंवार विचारले जाणारे प्रश्न – Samvidhan' }, description: { en: 'Find answers to frequently asked questions about the Constitution of India, Fundamental Rights, Duties, Articles, Amendments, Preamble and more.', mr: 'भारतीय संविधान, मूलभूत अधिकार, कर्तव्ये, कलमे, उद्देशिका, घटनादुरुस्ती आणि इतर महत्त्वाच्या विषयांवरील वारंवार विचारले जाणारे प्रश्न व उत्तरे जाणून घ्या.' }, priority: '0.8', changefreq: 'monthly' },
  '/about': { title: { en: 'About Samvidhan', mr: 'संविधान विषयी' }, description: { en: 'Learn about Samvidhan, an independent educational platform for constitutional knowledge.', mr: 'संविधान या स्वतंत्र शैक्षणिक व्यासपीठाविषयी जाणून घ्या.' }, priority: '0.5', changefreq: 'yearly' },
  '/contact': { title: { en: 'Contact Samvidhan', mr: 'संविधानशी संपर्क साधा' }, description: { en: 'Contact Samvidhan with questions, suggestions, feedback or corrections.', mr: 'प्रश्न, सूचना, अभिप्राय किंवा दुरुस्त्यांसाठी संविधानशी संपर्क साधा.' }, priority: '0.4', changefreq: 'yearly' },
  '/privacy': { title: { en: 'Privacy Policy | Samvidhan', mr: 'गोपनीयता धोरण | संविधान' }, description: { en: 'Read the Samvidhan Privacy Policy covering information, cookies, analytics and advertising.', mr: 'माहिती, कुकीज, विश्लेषण आणि जाहिरातींसंबंधी संविधानचे गोपनीयता धोरण वाचा.' }, priority: '0.3', changefreq: 'yearly' },
  '/privacy-policy': { title: { en: 'Privacy Policy | Samvidhan', mr: 'गोपनीयता धोरण | संविधान' }, description: { en: 'Read the Samvidhan Privacy Policy covering information, cookies, analytics and advertising.', mr: 'माहिती, कुकीज, विश्लेषण आणि जाहिरातींसंबंधी संविधानचे गोपनीयता धोरण वाचा.' }, priority: '0.3', changefreq: 'yearly' },
  '/terms': { title: { en: 'Terms & Conditions | Samvidhan', mr: 'नियम आणि अटी | संविधान' }, description: { en: 'Read the Samvidhan Terms and Conditions for using this educational website.', mr: 'या शैक्षणिक वेबसाइटच्या वापरासाठी संविधानचे नियम आणि अटी वाचा.' }, priority: '0.3', changefreq: 'yearly' },
  '/disclaimer': { title: { en: 'Disclaimer | Samvidhan', mr: 'अस्वीकरण | संविधान' }, description: { en: 'Read the Samvidhan educational and informational content disclaimer.', mr: 'संविधानच्या शैक्षणिक आणि माहितीपर सामग्रीचे अस्वीकरण वाचा.' }, priority: '0.3', changefreq: 'yearly' },
  '/editorial-policy': { title: { en: 'Editorial Policy | MySamvidhan', mr: 'संपादकीय धोरण | MySamvidhan' }, description: { en: 'The scope, sources and authorship information for MySamvidhan content.', mr: 'MySamvidhan वरील सामग्रीची व्याप्ती, स्रोत आणि लेखकत्वाची माहिती.' }, priority: '0.3', changefreq: 'yearly' },
  '/fact-checking-policy': { title: { en: 'Fact Checking Policy | MySamvidhan', mr: 'तथ्य पडताळणी धोरण | MySamvidhan' }, description: { en: 'How source links, dates and verification limits are described on MySamvidhan.', mr: 'MySamvidhan वरील स्रोत दुवे, तारखा आणि पडताळणीच्या मर्यादांची माहिती.' }, priority: '0.3', changefreq: 'yearly' },
  '/corrections-policy': { title: { en: 'Corrections Policy | MySamvidhan', mr: 'दुरुस्ती धोरण | MySamvidhan' }, description: { en: 'How to send a source-backed correction to MySamvidhan.', mr: 'MySamvidhan कडे स्रोतांसह दुरुस्ती कशी पाठवावी.' }, priority: '0.3', changefreq: 'yearly' },
  '/learn': { title: { en: 'Learn Indian Constitution | Samvidhan', mr: 'भारतीय संविधान शिका | संविधान' }, description: { en: 'Learn the Indian Constitution through guided Articles, Rights and exam preparation paths.', mr: 'मार्गदर्शित कलमे, अधिकार आणि परीक्षा तयारीच्या माध्यमातून भारतीय संविधान शिका.' }, priority: '0.8', changefreq: 'monthly' },
  '/exam-preparation': { title: { en: 'Exam Preparation | Samvidhan', mr: 'परीक्षा तयारी | संविधान' }, description: { en: 'Prepare for MPSC and UPSC Constitution and polity examinations.', mr: 'MPSC आणि UPSC संविधान व राज्यशास्त्र परीक्षांची तयारी करा.' }, priority: '0.7', changefreq: 'monthly' },
  '/premium': { title: { en: 'Samvidhan Premium | Learn Better', mr: 'संविधान प्रीमियम | अधिक चांगले शिका' }, description: { en: 'Explore structured constitutional revision, advanced practice and exam preparation.', mr: 'संरचित संविधान उजळणी, प्रगत सराव आणि परीक्षा तयारीचा अनुभव घ्या.' }, indexable: false },
  '/article/:id': { indexable: true, changefreq: 'monthly', priority: '0.7' },
  '/dashboard': { title: { en: 'Learning Dashboard | Samvidhan', mr: 'अध्ययन डॅशबोर्ड | संविधान' }, description: { en: 'Review saved Articles and the learning dashboard features available on Samvidhan.', mr: 'Samvidhan वरील जतन केलेली कलमे आणि अध्ययन डॅशबोर्डची उपलब्ध वैशिष्ट्ये पाहा.' }, indexable: false },
  '/progress': { title: { en: 'Learning Progress | Samvidhan', mr: 'अध्ययन प्रगती | संविधान' }, description: { en: 'View the learning progress indicators and practice summaries available on Samvidhan.', mr: 'Samvidhan वरील अध्ययन प्रगती निर्देशक आणि सराव सारांश पाहा.' }, indexable: false },
  '/premium-quiz': { title: { en: 'Advanced Quiz | Samvidhan', mr: 'प्रगत प्रश्नमंजुषा | संविधान' }, description: { en: 'Explore the advanced quiz interface and its topic and difficulty controls.', mr: 'प्रगत प्रश्नमंजुषेचा इंटरफेस आणि विषय व कठीणता निवडीचे पर्याय पाहा.' }, indexable: false },
  '/notes': { title: { en: 'Revision Notes | Samvidhan', mr: 'उजळणीच्या नोंदी | संविधान' }, description: { en: 'Browse the revision note cards currently available on Samvidhan.', mr: 'Samvidhan वर सध्या उपलब्ध असलेल्या उजळणीच्या नोंदी पहा.' }, indexable: false },
  '/bookmarks': { title: { en: 'Saved Articles | Samvidhan', mr: 'जतन केलेली कलमे | संविधान' }, description: { en: 'View the Constitution Articles saved in this browser.', mr: 'या ब्राउझरमध्ये जतन केलेली संविधानातील कलमे पाहा.' }, indexable: false },
}

export function getSeoRoute(pathname) {
  if (seoRoutes[pathname]) return seoRoutes[pathname]
  if (pathname === '/terms-and-conditions') return seoRoutes['/terms']
  if (pathname.startsWith('/article/')) return seoRoutes['/article/:id']
  if (pathname.startsWith('/current-affairs/')) return { indexable: true, changefreq: 'daily', priority: '0.7' }
  const rightMatch = pathname.match(/^\/fundamental-rights\/([^/]+)$/)
  if (rightMatch) {
    const right = rightBySlug(rightMatch[1])
    if (right) return { title: { en: right.seo?.title || right.title, mr: right.title }, description: { en: right.seo?.description || right.introduction, mr: right.introduction }, indexable: true }
  }
  const amendmentMatch = pathname.match(/^\/amendments\/([^/]+)$/)
  if (amendmentMatch) {
    const amendment = amendments.find((item) => item.slug === amendmentMatch[1])
    if (amendment) return { title: { en: `${amendment.number}${amendment.number === 1 ? 'st' : amendment.number === 2 ? 'nd' : amendment.number === 3 ? 'rd' : 'th'} Constitutional Amendment | MySamvidhan`, mr: `${amendment.number} वी घटनादुरुस्ती | MySamvidhan` }, description: { en: amendment.summary, mr: amendment.summary }, indexable: true }
  }
  return { title: { en: siteConfig.defaultTitle, mr: 'संविधान | भारताचे संविधान समजून घ्या' }, description: { en: siteConfig.defaultDescription, mr: 'भारतीय संविधानाबद्दल सोप्या भाषेत जाणून घ्या.' }, indexable: false }
}
