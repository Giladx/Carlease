'use client';

import { useState } from 'react';
import { sendFormEmails } from '../lib/email-client';

export default function LeadForm({ formType = 'Quote Request', title = 'Tell us what you are looking for', fields = [], submitLabel = 'Request a quote' }) {
  const initial = Object.fromEntries(fields.map((field) => [field.key, '']));
  const [values, setValues] = useState(initial);
  const [state, setState] = useState({ type: '', message: '' });
  const [sending, setSending] = useState(false);
  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setSending(true);
    setState({ type: '', message: '' });
    try {
      const name = values.name || [values.firstName, values.lastName].filter(Boolean).join(' ');
      await sendFormEmails({
        subject: `${formType}: ${name || values.email}`,
        formType,
        customerEmail: values.email,
        customerName: name,
        customerMessage: values.message || values.comments || '',
        fields: values
      });
      setState({ type: 'success', message: 'Thanks — your request is on its way. We will be in touch within 24 hours.' });
      setValues(initial);
    } catch (error) {
      setState({ type: 'error', message: error.message || 'The request could not be sent. Please call (305) 724-5534.' });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="lead-form" onSubmit={submit}>
      {title && <h3>{title}</h3>}
      <div className="lead-form-grid">
        {fields.map((field) => (
          <div className={`field ${field.wide ? 'field-wide' : ''}`} key={field.key}>
            <label htmlFor={`lead-${field.key}`}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
            {field.type === 'textarea' ? (
              <textarea id={`lead-${field.key}`} value={values[field.key]} onChange={(event) => update(field.key, event.target.value)} required={field.required} />
            ) : (
              <input id={`lead-${field.key}`} type={field.type || 'text'} value={values[field.key]} onChange={(event) => update(field.key, event.target.value)} required={field.required} />
            )}
          </div>
        ))}
      </div>
      <button className="button button-dark" type="submit" disabled={sending}>{sending ? 'Sending…' : submitLabel}</button>
      {state.message && <div className={`form-status ${state.type}`} role="status">{state.message}</div>}
    </form>
  );
}
