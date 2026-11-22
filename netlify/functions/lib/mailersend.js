// netlify/functions/lib/mailersend.js
//
// One place that sends mail through MailerSend, so every email type (welcome, drip, purchase)
// handles failure the same way.
//
// MailerSend accepts a request with HTTP 202 even when it then holds the message back (for example
// when sending is paused on the account or domain). In that case the response carries
// `x-send-paused: true` and no message is created. A bare `response.ok` check treats that as success,
// so callers would record an email as sent that never went out. Here a message only counts as sent
// when MailerSend returns a message id and does not report that sending is paused.

const FROM_EMAIL = 'hello@digitalwellbeingscore.app';
const FROM_NAME = 'Digital Wellbeing Score';

async function sendMail({ to, subject, html, text }) {
    const response = await fetch('https://api.mailersend.com/v1/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.MAILERSEND_API_KEY}`,
        },
        body: JSON.stringify({
            from: { email: FROM_EMAIL, name: FROM_NAME },
            to: [{ email: to }],
            subject,
            html,
            text,
        }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`MailerSend send failed (${response.status}): ${errorBody}`);
    }

    const messageId = response.headers.get('x-message-id');
    if (response.headers.get('x-send-paused') === 'true') {
        throw new Error(`MailerSend accepted the message but sending is paused on the account (x-send-paused). Nothing was sent. Message id: ${messageId || 'none'}`);
    }
    if (!messageId) {
        throw new Error('MailerSend returned success but no message id, so the email may not have been sent.');
    }
    return messageId;
}

module.exports = { sendMail, FROM_EMAIL, FROM_NAME };
