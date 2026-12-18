import "server-only";
import nodemailer from "nodemailer";

// Wysyłka przez SMTP. Bez konfiguracji e-maile są pomijane.
// Nie logujemy adresów ani treści (dane osobowe).

function transport() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });
}

export async function sendEmail(to: string, subject: string, text: string) {
  const t = transport();
  if (!t) {
    console.info("[email] SMTP nieskonfigurowany, pomijam wysyłkę.");
    return;
  }
  try {
    await t.sendMail({ from: process.env.EMAIL_FROM, to, subject, text });
  } catch {
    // Zgłoszenie jest już zapisane; błąd wysyłki nie może go cofnąć.
    console.error("[email] Nie udało się wysłać wiadomości.");
  }
}
