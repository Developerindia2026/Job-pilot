import "dotenv/config";
import { BrevoClient } from "@getbrevo/brevo";

const apiKey = process.env.BREVO_KEY_MAILER;

if (!apiKey) {
  throw new Error("BREVO_KEY_MAILER is missing from .env");
}

const brevo = new BrevoClient({
  apiKey,
});

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!to) {
    throw new Error("Recipient email is missing");
  }

  const result = await brevo.transactionalEmails.sendTransacEmail({
    subject,
    textContent: text,
    htmlContent: html,
    sender: {
      name: "JOBPILOT",
      email: process.env.SENDER_EMAIL,
    },
    to: [{ email: to }],
  });

  return result;
};
