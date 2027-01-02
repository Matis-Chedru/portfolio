import process from 'node:process';

export function notifyContactWebhook(entry) {
  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  if (!webhookUrl.startsWith('https://') && !webhookUrl.startsWith('http://')) return;

  const summary = [
    `Nouveau message sur le portfolio`,
    `De : ${entry.name} (${entry.email})${entry.company ? ` - ${entry.company}` : ''}`,
    `Sujet : ${entry.subject}`,
    `Message : ${entry.message.slice(0, 1200)}`,
  ].join('\n');

  fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: summary,
      name: entry.name,
      email: entry.email,
      company: entry.company,
      subject: entry.subject,
      message: entry.message,
      createdAt: entry.created_at,
    }),
    signal: AbortSignal.timeout(5000),
  }).catch((err) => {
    console.warn('[contact] Notification webhook ignorée :', err?.message || err);
  });
}
