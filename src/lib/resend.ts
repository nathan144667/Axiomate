import { Resend } from 'resend';

export const resend = new Resend(process.env.RESEND_API_KEY);

export function contactEmailHtml({ name, email, subject, message }: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e0e0e8; padding: 2rem; border-radius: 12px;">
      <h1 style="color: #3b82f6; margin-bottom: 1rem;">Nouveau message — Axiomate</h1>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px; color: #888; vertical-align: top;">Nom</td><td style="padding: 8px;">${name}</td></tr>
        <tr><td style="padding: 8px; color: #888; vertical-align: top;">Email</td><td style="padding: 8px;"><a href="mailto:${email}" style="color: #3b82f6;">${email}</a></td></tr>
        <tr><td style="padding: 8px; color: #888; vertical-align: top;">Sujet</td><td style="padding: 8px;">${subject}</td></tr>
        <tr><td style="padding: 8px; color: #888; vertical-align: top;">Message</td><td style="padding: 8px; white-space: pre-wrap;">${message}</td></tr>
      </table>
      <hr style="border: 1px solid #1a1a2e; margin: 1.5rem 0;" />
      <p style="font-size: 0.8rem; color: #555;">Envoyé depuis le formulaire de contact Axiomate</p>
    </div>
  `;
}
