import SectionIntro from '../../components/SectionIntro';

const faqs = [
  ['What is the minimum credit score you approve?', 'There is no single minimum score. We work with multiple lenders and review the full picture of each application, including income, history, and the vehicle you want.'],
  ['How long does approval take?', 'Many applications receive an initial answer quickly. A specialist will explain any next steps and keep you updated throughout the process.'],
  ['Can you deliver the vehicle to my home?', 'Yes. Free home delivery is available for qualifying transactions, and we coordinate the details directly with you.'],
  ['What lease terms are available?', 'Most programs fall between 24 and 39 months. Your exact options depend on the vehicle, lender, and application.'],
  ['Can I end my current lease through United Auto Lease?', 'Yes. Visit our lease-end page and share your vehicle details. We will help you understand your options and plan the next step.'],
  ['Are the inventory prices final?', 'Published prices are estimates and can change based on trim, credit, taxes, fees, and current dealer programs. Contact us for a quote tailored to you.']
];

export default function FaqPage() {
  return (
    <>
      <section className="page-hero"><div className="shell"><p className="eyebrow">Good questions deserve clear answers</p><h1>Frequently asked questions</h1><p>Everything you need to know before you start your next lease.</p></div></section>
      <section className="section section-alt"><div className="shell"><SectionIntro eyebrow="Before you apply" title="A more useful FAQ" align="center" /><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>
      <section className="section quote-band"><div className="shell" style={{ maxWidth: 760 }}><SectionIntro eyebrow="Still deciding?" title="Talk with a lease specialist">Call <a href="tel:3057245534">(305) 724-5534</a> or request a quote and we will help you map out the right next step.</SectionIntro></div></section>
    </>
  );
}
