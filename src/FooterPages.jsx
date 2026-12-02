import { Seo, SiteHeader, SiteFooter } from './ArticlePages.jsx'
import { useLanguage } from './LanguageContext.jsx'
import { aboutContent } from './data/aboutContent.js'
import { privacyPolicy } from './data/privacyPolicy.js'
import { termsConditions } from './data/termsConditions.js'
import { disclaimerContent } from './data/disclaimerContent.js'
import './FooterPages.css'

const pageMeta = {
  about: { path: '/about', title: 'About MySamvidhan', description: 'Learn about MySamvidhan and its purpose: making the Constitution of India easier to explore.' },
  contact: { path: '/contact', title: 'Contact Us', description: 'Contact MySamvidhan with questions, suggestions or corrections.' },
  privacy: { path: '/privacy-policy', title: 'Privacy Policy', description: 'How MySamvidhan handles browser preferences, enquiries and third-party services.' },
  terms: { path: '/terms-and-conditions', title: 'Terms and Conditions', description: 'Terms for using the MySamvidhan educational website.' },
  disclaimer: { path: '/disclaimer', title: 'Disclaimer', description: 'The educational purpose and limitations of information published by MySamvidhan.' },
}

const copy = (value, language) => typeof value === 'string' ? value : value?.[language] || value?.en || ''

function StaticPage({ type }) {
  const { language } = useLanguage()
  const mr = language === 'mr'
  const meta = pageMeta[type]
  const heading = type === 'about' ? (mr ? 'MySamvidhan बद्दल' : 'About MySamvidhan')
    : type === 'contact' ? (mr ? 'संपर्क साधा' : 'Contact Us')
      : copy(({ privacy: privacyPolicy, terms: termsConditions, disclaimer: disclaimerContent })[type]?.title, language)
  const description = type === 'about' ? copy(aboutContent.sections[0].paragraphs[0], language)
    : type === 'contact' ? (mr ? 'प्रश्न, सूचना किंवा दुरुस्त्यांसाठी आमच्याशी ईमेलद्वारे संपर्क साधा.' : 'For questions, suggestions or corrections, email info@mysamvidhan.in.')
      : copy(({ privacy: privacyPolicy, terms: termsConditions, disclaimer: disclaimerContent })[type]?.intro, language) || meta.description
  return <><Seo title={`${meta.title} | MySamvidhan`} description={description} path={meta.path} /><SiteHeader /><main className="footer-page">
    <nav className="footer-breadcrumb" aria-label={mr ? 'मार्गक्रमण' : 'Breadcrumb'}><a href="/">{mr ? 'मुख्यपृष्ठ' : 'Home'}</a><span aria-hidden="true">›</span><span aria-current="page">{heading}</span></nav>
    <header className="footer-page-hero"><h1>{heading}</h1></header>
    <article className="footer-document">
      {type === 'about' && aboutContent.sections.map((section, index) => <section className="footer-content-section" key={section.id}>
        {index > 0 && <h2>{copy(section.title, language)}</h2>}
        {section.intro && <p>{copy(section.intro, language)}</p>}
        {section.paragraphs?.map((paragraph, i) => <p key={i}>{copy(paragraph, language)}</p>)}
        {section.items?.map((item, i) => <div key={i}><h3>{copy(item.title, language)}</h3>{item.paragraphs?.map((p, j) => <p key={j}>{copy(p, language)}</p>)}</div>)}
        {section.bullets && <ul>{section.bullets.map((item, i) => <li key={i}>{copy(item, language)}</li>)}</ul>}
        {section.closing && <p>{copy(section.closing, language)}</p>}
      </section>)}
      {type === 'privacy' && <><section className="footer-content-section"><p>{copy(privacyPolicy.intro, language)}</p></section>{privacyPolicy.sections.map((section, i) => <section className="footer-content-section" key={i}><h2>{copy(section.title, language)}</h2>{section.paragraphs?.map((p, j) => <p key={j}>{copy(p, language)}</p>)}{section.list && <ul>{section.list.map((item, j) => <li key={j}>{copy(item, language)}</li>)}</ul>}{section.links?.map((link) => <p key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{copy(link.title, language)}</a></p>)}</section>)}<section className="footer-content-section"><h2>{copy(privacyPolicy.contact.title, language)}</h2><p>{copy(privacyPolicy.contact.body, language)}</p><a href="mailto:info@mysamvidhan.in">info@mysamvidhan.in</a></section></>}
      {type === 'terms' && <><section className="footer-content-section"><p>{copy(termsConditions.intro, language)}</p></section>{termsConditions.sections.map((section, i) => <section className="footer-content-section" key={i}><h2>{copy(section.title, language)}</h2>{section.paragraphs?.map((p, j) => <p key={j}>{copy(p, language)}</p>)}{section.bullets && <ul>{section.bullets.map((item, j) => <li key={j}>{copy(item, language)}</li>)}</ul>}{section.closing?.map((p, j) => <p key={j}>{copy(p, language)}</p>)}</section>)}</>}
      {type === 'disclaimer' && <>{disclaimerContent.introduction.map((p, i) => <section className="footer-content-section" key={`intro-${i}`}><p>{copy(p, language)}</p></section>)}{disclaimerContent.sections.map((section, i) => <section className="footer-content-section" key={i}><h2>{copy(section.title, language)}</h2>{section.paragraphs?.map((p, j) => <p key={j}>{copy(p, language)}</p>)}</section>)}</>}
      {type === 'contact' && <section className="footer-content-section"><h2>{mr ? 'प्रश्न आणि दुरुस्त्या' : 'Questions and corrections'}</h2><p>{description}</p><p>{mr ? 'संविधानातील तरतुदींबाबत सूचना पाठवताना संबंधित अनुच्छेद किंवा पृष्ठाची लिंक द्या. यामुळे संदर्भ तपासणे सोपे होते.' : 'When suggesting a correction to a constitutional explanation, include the relevant Article or page link so the reference can be checked.'}</p><a href="mailto:info@mysamvidhan.in">info@mysamvidhan.in</a></section>}
    </article>
  </main><SiteFooter /></>
}

export function AboutPage() { return <StaticPage type="about" /> }
export function ContactPage() { return <StaticPage type="contact" /> }
export function PrivacyPage() { return <StaticPage type="privacy" /> }
export function TermsPage() { return <StaticPage type="terms" /> }
export function DisclaimerPage() { return <StaticPage type="disclaimer" /> }
