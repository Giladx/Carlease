export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function sendFormEmails({ subject, formType, customerEmail, customerName, customerMessage = '', fields = {}, attachments = [] }) {
  const processedAttachments = await Promise.all(
    attachments.filter((item) => item?.blob).map(async (item) => ({
      filename: item.filename || 'application.pdf',
      content: await blobToBase64(item.blob)
    }))
  );

  const response = await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject, formType, customerEmail, customerName, customerMessage,
      fields, attachments: processedAttachments, _honeypot: '', _formLoadedAt: ''
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) throw new Error(result.error || 'Email sending failed');
  return result;
}
