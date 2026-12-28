import Link from 'next/link';
import SectionIntro from '../components/SectionIntro';
import LeadForm from '../components/LeadForm';

const benefits = [
  ['01', 'Low credit welcome', 'We work with multiple lenders to find a route forward, even when your credit story is complicated.'],
  ['02', 'Clear monthly pricing', 'No dealer markups hiding in the fine print. We explain the numbers before you commit.'],
  ['03', 'Free home delivery', 'Once everything is approved, we bring your vehicle to your door at no extra cost.'],
  ['04', 'A real human answers', 'Get a lease specialist who knows your file and stays with you through delivery.']
];

const testimonials = [
  ['“The whole process felt simple. They found the vehicle, explained the numbers, and delivered it to my home.”', 'Recent United Auto Lease customer'],
  ['“I expected the credit process to be stressful. Instead, the team gave me options and kept me updated.”', 'Recent United Auto Lease customer'],
  ['“Transparent, responsive, and much easier than spending a day at a dealership.”', 'Recent United Auto Lease customer']
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">A better way to lease</p>
            <h1>Get into the driver’s seat without the dealership runaround.</h1>
            <p className="hero-lede">Flexible 24–39 month leases, clear pricing, and a team that brings the process to you.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="#quote">Get a free quote</Link>
              <Link className="button button-ghost" href="/leasing-deals">Browse vehicles</Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><b>15+ years</b>Industry experience</div>
              <div className="hero-stat"><b>10,000+</b>Happy customers</div>
              <div className="hero-stat"><b>24–48 hrs</b>Home delivery</div>
            </div>
          </div>
          <div className="hero-aside">
            <strong>5.0</strong>
            <span>Rated by customers who wanted a clearer, more personal leasing experience.</span>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="shell">
          <SectionIntro eyebrow="The simple route" title="From shortlist to driveway in three steps">We take the friction out of leasing so you can spend your time choosing the car—not negotiating the process.</SectionIntro>
          <div className="steps-grid">
            {[
              ['01', 'Choose your car', 'Browse the inventory or tell us exactly what you have in mind.'],
              ['02', 'Apply online', 'Complete a secure credit application in a few focused minutes.'],
              ['03', 'Drive it home', 'We coordinate the final details and deliver your vehicle to your door.']
            ].map(([number, title, body]) => <article className="step-card" key={number}><span className="step-mark">{number}</span><h3>{title}</h3><p>{body}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <SectionIntro eyebrow="Why United Auto Lease" title="The details matter">A modern lease experience should feel more like expert guidance than a negotiation.</SectionIntro>
          <div className="benefits-grid">{benefits.map(([number, title, body], index) => <article className={`benefit-card ${index === 0 ? 'highlight' : ''}`} key={number}><span className="icon">{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="shell">
          <SectionIntro eyebrow="In the spotlight" title="A leasing company with a story">Our work has been featured in conversations about business, service, and building a better customer experience.</SectionIntro>
          <div className="media-grid">
            <article className="media-card"><img src="/images/legacy-makers-tv-special.png" alt="United Auto Lease on Legacy Makers TV" /><div className="media-card-body"><h3>Inside Success TV</h3><p>Watch Joseph Tal share the story behind a more transparent auto leasing model.</p><a className="button button-ghost" href="https://insidesuccess.tv/programs/legacymakerstvcomjoseph-oren-tal" target="_blank" rel="noreferrer">Watch the episode</a></div></article>
            <article className="media-card"><img src="/images/rudy-mawer-podcast.png" alt="The Rudy Mawer Show" /><div className="media-card-body"><h3>The Rudy Mawer Show</h3><p>An in-depth conversation about growth, trust, and the future of the leasing industry.</p><a className="button button-ghost" href="https://drive.google.com/file/d/1mYHQO2pkSFUTh7EWgdTSwyTLxprr6Utc/view?usp=sharing" target="_blank" rel="noreferrer">Watch the interview</a></div></article>
            <article className="media-card"><img src="/images/ebook-how-to-lease.png" alt="How to Lease a Car Pain Free book cover" /><div className="media-card-body"><h3>How to Lease a Car Pain Free</h3><p>Practical guidance from 15+ years in the business, available as an Amazon eBook.</p><a className="button button-ghost" href="https://www.amazon.com/How-Lease-NEW-PAIN-FREE-ebook/dp/B0F9TSZZTQ" target="_blank" rel="noreferrer">See the book</a></div></article>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="shell">
          <SectionIntro eyebrow="Customer notes" title="The experience people remember" align="center" />
          <div className="testimonial-grid">{testimonials.map(([quote, byline]) => <blockquote className="testimonial" key={quote}><p>{quote}</p><cite>{byline}</cite></blockquote>)}</div>
        </div>
      </section>

      <section className="section quote-band" id="quote">
        <div className="shell quote-grid">
          <SectionIntro eyebrow="Start here" title="Tell us what you are looking for">Share a few details and a lease specialist will respond with practical options.</SectionIntro>
          <LeadForm formType="Homepage Quote Form" title="Request your free quote" submitLabel="Send my request" fields={[
            { key: 'firstName', label: 'First name', required: true }, { key: 'lastName', label: 'Last name', required: true },
            { key: 'email', label: 'Email', type: 'email', required: true }, { key: 'phone', label: 'Phone', type: 'tel', required: true },
            { key: 'vehicle', label: 'Vehicle you want', wide: true }, { key: 'message', label: 'Anything we should know?', type: 'textarea', wide: true }
          ]} />
        </div>
      </section>
    </>
  );
}
