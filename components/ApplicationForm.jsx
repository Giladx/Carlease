'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { applicationConfigs, flattenFields, states } from '../lib/forms';
import { sendFormEmails } from '../lib/email-client';

const emptyValue = (field) => field.type === 'select' ? '' : '';

function getInitialValues(config) {
  return Object.fromEntries(config.sections.flatMap((section) => section.fields).map((field) => [field.key, emptyValue(field)]));
}

async function makePdf(config, values) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  let y = 22;
  doc.setFontSize(18);
  doc.text('United Auto Lease', 20, y);
  y += 10;
  doc.setFontSize(13);
  doc.text(config.formType, 20, y);
  y += 12;
  doc.setFontSize(9);
  for (const [key, value] of Object.entries(flattenFields(values))) {
    const line = `${key}: ${String(value)}`;
    const wrapped = doc.splitTextToSize(line, 170);
    if (y > 275) { doc.addPage(); y = 20; }
    doc.text(wrapped, 20, y);
    y += wrapped.length * 5 + 2;
  }
  return doc.output('blob');
}

function Field({ field, value, onChange }) {
  const inputId = `field-${field.key}`;
  return (
    <div className={`field ${field.wide ? 'field-wide' : ''}`}>
      <label htmlFor={inputId}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
      {field.type === 'select' ? (
        <select id={inputId} value={value} onChange={(event) => onChange(field.key, event.target.value)} required={field.required}>
          <option value="">Select {field.label.toLowerCase()}</option>
          {field.options.map((option) => {
            const [optionValue, optionLabel] = Array.isArray(option) ? option : [option, option];
            return <option key={optionValue} value={optionValue}>{optionLabel}</option>;
          })}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea id={inputId} value={value} onChange={(event) => onChange(field.key, event.target.value)} required={field.required} />
      ) : (
        <input id={inputId} type={field.type || 'text'} value={value} onChange={(event) => onChange(field.key, event.target.value)} required={field.required} />
      )}
    </div>
  );
}

export default function ApplicationForm({ kind }) {
  const config = applicationConfigs[kind];
  const [values, setValues] = useState(() => getInitialValues(config));
  const [status, setStatus] = useState({ type: '', message: '' });
  const [sending, setSending] = useState(false);
  const fields = useMemo(() => flattenFields(values), [values]);

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setSending(true);
    setStatus({ type: '', message: '' });
    try {
      const pdf = await makePdf(config, values);
      await sendFormEmails({
        subject: `${config.formType}: ${values[config.emailKey]}`,
        formType: config.formType,
        customerEmail: values[config.emailKey],
        customerName: values.firstName || values.primaryFirstName || values.businessName,
        customerMessage: values.comments || '',
        fields,
        attachments: [{ filename: `${kind}-application.pdf`, blob: pdf }]
      });
      setStatus({ type: 'success', message: 'Application received. A lease specialist will contact you within 24 hours.' });
      setValues(getInitialValues(config));
    } catch (error) {
      setStatus({ type: 'error', message: error.message || 'The application could not be sent. Please call (305) 724-5534.' });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">United Auto Lease</p>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
          <div className="application-switcher" aria-label="Application type">
            <Link className={kind === 'personal' ? 'active' : ''} href="/personal-application">Personal</Link>
            <Link className={kind === 'business' ? 'active' : ''} href="/business-application">Business</Link>
            <Link className={kind === 'joint' ? 'active' : ''} href="/joint-application">Joint</Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell form-layout">
          <form className="form-shell" onSubmit={submit}>
            {config.sections.map((section) => (
              <fieldset className="form-section" key={section.title}>
                <legend>{section.title}</legend>
                <div className="field-grid">
                  {section.fields.map((field) => <Field key={field.key} field={field} value={values[field.key] || ''} onChange={update} />)}
                </div>
              </fieldset>
            ))}
            <div className="form-submit">
              <small>By submitting, you agree that United Auto Lease may contact you about your application.</small>
              <button className="button button-dark" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send application'}</button>
            </div>
            {status.message && <div className={`form-status ${status.type}`} role="status">{status.message}</div>}
          </form>
          <aside className="form-aside">
            <h3>A clear path to your next car</h3>
            <p>We keep the process personal, transparent, and practical from the first conversation to delivery.</p>
            <ul>
              <li>Secure online application</li>
              <li>Competitive lease programs</li>
              <li>Free home delivery</li>
              <li>Real support from a lease specialist</li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
