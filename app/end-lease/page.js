import SectionIntro from '../../components/SectionIntro';
import LeadForm from '../../components/LeadForm';

export const metadata = { title: 'End Your Current Lease | United Auto Lease' };

export default function EndLeasePage() {
  return (
    <>
      <section className="page-hero"><div className="shell"><p className="eyebrow">Your next move starts here</p><h1>End your current lease with a clearer plan.</h1><p>Share your vehicle details and we will help you understand the timing, options, and next vehicle that fits your life.</p></div></section>
      <section className="section"><div className="shell lease-layout"><div className="lease-panel"><p className="eyebrow">Lease-end concierge</p><h2>Turn the last mile into the next chapter.</h2><p>Whether you are ready to return, buy, or move into a new lease, our team makes the transition feel straightforward.</p><div className="trust-row"><div><strong>4.9★</strong><span>Customer rating</span></div><div><strong>15+</strong><span>Years experience</span></div><div><strong>24h</strong><span>Typical response</span></div></div></div><LeadForm formType="Lease End Valuation" title="Get your lease valuation" submitLabel="Request my valuation" fields={[
        { key: 'name', label: 'Full name', required: true }, { key: 'email', label: 'Email', type: 'email', required: true }, { key: 'phone', label: 'Phone', type: 'tel', required: true },
        { key: 'vehicle', label: 'Year, make, and model', required: true }, { key: 'leaseCompany', label: 'Current lease company' }, { key: 'leaseEndDate', label: 'Lease-end date', type: 'date' },
        { key: 'mileage', label: 'Current mileage', type: 'number' }, { key: 'message', label: 'What would you like to do next?', type: 'textarea', wide: true }
      ]} /></div></section>
      <section className="section section-alt"><div className="shell"><SectionIntro eyebrow="The handoff" title="What happens next" align="center" /><div className="steps-grid">{[['01', 'We review the details', 'We look at your vehicle, timeline, and goals.'], ['02', 'We explain your options', 'Return, purchase, or replace—we make the tradeoffs clear.'], ['03', 'You choose the next step', 'Move forward with a plan that fits your budget and timing.']].map(([number, title, body]) => <article className="step-card" key={number}><span className="step-mark">{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
    </>
  );
}
