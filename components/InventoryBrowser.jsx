'use client';

import { useMemo, useState } from 'react';
import { vehiclesData } from '../lib/vehicles';
import { sendFormEmails } from '../lib/email-client';

const categories = ['All', ...Array.from(new Set(vehiclesData.map((vehicle) => vehicle.category))).sort()];
const priceOf = (vehicle) => Number(String(vehicle.leasePrice).replace(/[^0-9]/g, '')) || 0;

export default function InventoryBrowser() {
  const [category, setCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  const filtered = useMemo(() => vehiclesData.filter((vehicle) => {
    const matchesCategory = category === 'All' || vehicle.category === category;
    const matchesPrice = priceOf(vehicle) <= maxPrice;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${vehicle.manufacturer} ${vehicle.name}`.toLowerCase().includes(query);
    return matchesCategory && matchesPrice && matchesSearch;
  }), [category, maxPrice, search]);

  const grouped = useMemo(() => filtered.reduce((groups, vehicle) => {
    const key = vehicle.category || 'Other';
    groups[key] = groups[key] || [];
    groups[key].push(vehicle);
    return groups;
  }, {}), [filtered]);

  async function submitInquiry(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const form = new FormData(event.currentTarget);
    setSending(true);
    setMessage('');
    try {
      const values = Object.fromEntries(form.entries());
      await sendFormEmails({
        subject: `Vehicle inquiry: ${selected.manufacturer} ${selected.name}`,
        formType: 'Vehicle Inquiry',
        customerEmail: values.email,
        customerName: values.name,
        customerMessage: values.message,
        fields: { vehicle: `${selected.manufacturer} ${selected.name}`, monthlyPrice: selected.leasePrice, phone: values.phone }
      });
      setMessage('Thanks — we received your inquiry and will be in touch soon.');
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error.message || 'The inquiry could not be sent. Please call (305) 724-5534.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section className="inventory-hero"><div className="shell"><div className="inventory-head"><div><p className="eyebrow">Find your next vehicle</p><h1>Browse the inventory with a better starting point.</h1></div><p>Lease prices are estimates and can change with trim, credit, and current programs. Contact us for a quote built around you.</p></div><div className="filter-panel"><div className="filter-row"><label htmlFor="inventory-search">Search vehicles</label><input id="inventory-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try Honda CR-V" /><label htmlFor="max-price">Up to monthly</label><input id="max-price" type="range" min="0" max="2000" step="25" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} /><span className="price-display">${maxPrice.toLocaleString()} / mo</span><strong>{filtered.length} vehicles</strong></div></div></div></section>
      <section className="section section-alt"><div className="shell"><div className="category-tabs" aria-label="Vehicle categories">{categories.map((item) => <button className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)} type="button">{item}</button>)}</div>{filtered.length === 0 ? <div className="inventory-empty">No vehicles match those filters. Try a wider price range.</div> : <div className="vehicle-groups">{Object.entries(grouped).map(([group, vehicles]) => <section className="vehicle-group" key={group}><h2>{group}</h2><div className="vehicle-grid">{vehicles.map((vehicle) => <article className="vehicle-card" key={vehicle.id}><img src={vehicle.image || '/images/logo-united-auto-lease.png'} alt={`${vehicle.manufacturer} ${vehicle.name}`} onError={(event) => { event.currentTarget.src = '/images/logo-united-auto-lease.png'; }} /><div className="vehicle-body"><div className="vehicle-meta"><span>{vehicle.manufacturer}</span><span>{vehicle.leasePrice}</span></div><h3>{vehicle.name}</h3><p>{vehicle.description}</p><button className="button button-cyan" type="button" onClick={() => { setSelected(vehicle); setMessage(''); }}>Ask about this vehicle</button></div></article>)}</div></section>)}</div>}</div></section>
      {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="vehicle-dialog-title"><button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close">×</button><h2 id="vehicle-dialog-title">Ask about the {selected.manufacturer} {selected.name}</h2><p>{selected.leasePrice} estimated monthly · {selected.dealerLocation}</p><form onSubmit={submitInquiry}><div className="lead-form-grid"><div className="field"><label htmlFor="vehicle-name">Name *</label><input id="vehicle-name" name="name" required /></div><div className="field"><label htmlFor="vehicle-email">Email *</label><input id="vehicle-email" name="email" type="email" required /></div><div className="field"><label htmlFor="vehicle-phone">Phone *</label><input id="vehicle-phone" name="phone" type="tel" required /></div><div className="field field-wide"><label htmlFor="vehicle-message">Message</label><textarea id="vehicle-message" name="message" defaultValue={`I am interested in the ${selected.manufacturer} ${selected.name}.`} /></div></div><button className="button button-dark" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send inquiry'}</button>{message && <div className="form-status success" role="status">{message}</div>}</form></div></div>}
    </>
  );
}
