import nodemailer from 'nodemailer';

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export const sendContactEmail = async ({ name, email, message }) => {
  const account = process.env.GMAIL_USER || process.env.CONTACT_EMAIL_TO || 'aliabdalla09zx@gmail.com';
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');

  if (!account || !password) {
    const error = new Error('Gmail delivery is not configured on the server.');
    error.statusCode = 503;
    throw error;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: account, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  const escapedName = escapeHtml(name);
  const escapedEmail = escapeHtml(email);
  const escapedMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');

  await transporter.sendMail({
    from: `Portfolio Contact <${account}>`,
    to: process.env.CONTACT_EMAIL_TO || 'aliabdalla09zx@gmail.com',
    replyTo: email,
    subject: 'New portfolio contact form message',
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    html: `<p><strong>Name:</strong> ${escapedName}</p><p><strong>Email:</strong> ${escapedEmail}</p><p>${escapedMessage}</p>`
  });
};
