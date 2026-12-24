import { Resend } from "resend";
import { buildIcsFile, calendarLabels, googleCalendarUrl } from "./calendar";
import { getContent } from "./content";
import { formatDateLong, formatDuration, formatPrice, formatTime } from "./format";
import { l3, type Locale } from "./i18n";
import { prisma } from "./prisma";

export type MailKind = "booking" | "cancellation" | "reschedule" | "reminder" | "admin" | "reset" | "contact" | "contact_admin";

type Outbound = {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
  kind: MailKind;
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
};

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

function fromAddress() {
  return process.env.EMAIL_FROM || process.env.MAIL_FROM || "Level Skin Studio <onboarding@resend.dev>";
}

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function languageName(locale: Locale) {
  if (locale === "nl") return "Nederlands";
  if (locale === "en") return "English";
  return "Français";
}

function shell(title: string, body: string, locale: Locale = "fr") {
  const logo = `${siteUrl()}/brand/logo.png?v=brown3`;
  return `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f6f4f1;color:#1a1a18;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4f1;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fbfaf8;border:1px solid #ddd8d0;">
        <tr><td style="padding:28px 32px 0;text-align:center;">
          <img src="${logo}" width="196" height="93" alt="LeVEL Skin Studio" style="display:block;margin:0 auto;border:0;width:196px;max-width:100%;height:auto;" />
        </td></tr>
        <tr><td style="padding:8px 32px 36px;font-family:Helvetica,Arial,sans-serif;font-weight:300;font-size:15px;line-height:1.65;color:#1a1a18;">
          <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-weight:500;font-size:32px;line-height:1.1;">${esc(title)}</h1>
          ${body}
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

async function deliver(message: Outbound) {
  const key = process.env.RESEND_API_KEY;
  let status: "SENT" | "SKIPPED" | "FAILED" = "SKIPPED";
  let detail = "RESEND_API_KEY not set — email logged only";
  if (key) {
    try {
      const resend = new Resend(key);
      const { data, error } = await resend.emails.send(
        {
          from: fromAddress(),
          to: [message.to],
          ...(message.replyTo ? { replyTo: message.replyTo } : {}),
          subject: message.subject,
          html: message.html,
          text: message.text,
          ...(message.attachments?.length ? { attachments: message.attachments } : {}),
        },
        { idempotencyKey: message.idempotencyKey.slice(0, 256) },
      );
      if (error) {
        status = "FAILED";
        detail = error.message;
      } else {
        status = "SENT";
        detail = data?.id ?? "";
      }
    } catch (error) {
      status = "FAILED";
      detail = error instanceof Error ? error.message : "send failed";
    }
  }
  await prisma.emailLog.create({
    data: {
      to: message.to,
      subject: message.subject,
      kind: message.kind,
      status,
      detail: detail.slice(0, 500),
      preview: message.text.slice(0, 2000),
    },
  });
  return { status, detail };
}

type MailAppointment = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  notes?: string | null;
  status?: string | null;
  date: string;
  startMin: number;
  endMin: number;
  locale: string;
  manageToken: string;
  service: { nameFr: string; nameNl: string; nameEn: string; priceCents: number; durationMin: number };
  practitioner: { name: string } | null;
};

function localeOf(value: string): Locale {
  return value === "nl" || value === "en" ? value : "fr";
}

function copy(kind: "booking" | "cancellation" | "reschedule" | "reminder") {
  const map: Record<"booking" | "cancellation" | "reschedule" | "reminder", { subject: Record<Locale, string>; title: Record<Locale, string>; lead: Record<Locale, string> }> = {
    booking: {
      subject: {
        fr: "Votre rendez-vous — Level Skin Studio",
        nl: "Uw afspraak — Level Skin Studio",
        en: "Your appointment — Level Skin Studio",
      },
      title: {
        fr: "Votre rendez-vous est confirmé.",
        nl: "Uw afspraak is bevestigd.",
        en: "Your appointment is confirmed.",
      },
      lead: {
        fr: "Merci pour votre confiance.\n\nNous avons hâte de vous accueillir chez Level Skin Studio pour un moment dédié à votre peau.\n\nÀ très bientôt.",
        nl: "Bedankt voor uw vertrouwen.\n\nWe kijken ernaar uit om u te verwelkomen bij Level Skin Studio voor een moment gewijd aan uw huid.\n\nTot heel binnenkort.",
        en: "Thank you for your trust.\n\nWe look forward to welcoming you at Level Skin Studio for a moment dedicated to your skin.\n\nSee you very soon.",
      },
    },
    cancellation: {
      subject: {
        fr: "Annulation — Level Skin Studio",
        nl: "Annulering — Level Skin Studio",
        en: "Cancellation — Level Skin Studio",
      },
      title: {
        fr: "Votre rendez-vous a bien été annulé.",
        nl: "Uw afspraak is geannuleerd.",
        en: "Your appointment has been cancelled.",
      },
      lead: {
        fr: "Vous pouvez réserver un nouveau rendez-vous à tout moment sur notre site.\n\nAu plaisir de vous accueillir prochainement chez Level Skin Studio.",
        nl: "U kunt op elk moment een nieuwe afspraak boeken via onze website.\n\nWe hopen u binnenkort weer te mogen verwelkomen bij Level Skin Studio.",
        en: "You can book a new appointment at any time on our website.\n\nWe look forward to welcoming you soon at Level Skin Studio.",
      },
    },
    reschedule: {
      subject: {
        fr: "Horaire modifié — Level Skin Studio",
        nl: "Uur gewijzigd — Level Skin Studio",
        en: "Time changed — Level Skin Studio",
      },
      title: { fr: "Nouvel horaire.", nl: "Nieuw uur.", en: "New time." },
      lead: {
        fr: "Votre rendez-vous a été déplacé. Voici le détail à jour.",
        nl: "Uw afspraak is verplaatst. Dit zijn de bijgewerkte gegevens.",
        en: "Your appointment has moved. Here are the updated details.",
      },
    },
    reminder: {
      subject: {
        fr: "Rappel — Level Skin Studio",
        nl: "Herinnering — Level Skin Studio",
        en: "Reminder — Level Skin Studio",
      },
      title: { fr: "À demain, ou presque.", nl: "Bijna zover.", en: "Coming up." },
      lead: {
        fr: "Petit rappel de votre rendez-vous au studio.",
        nl: "Een korte herinnering aan uw afspraak in het atelier.",
        en: "A short reminder of your appointment at the studio.",
      },
    },
  };
  return map[kind];
}

function rowHtml(label: string, value: string) {
  return `<p style="margin:0 0 10px;"><span style="display:block;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6f6c66;">${esc(label)}</span>${esc(value)}</p>`;
}

export async function sendCustomerMail(appointment: MailAppointment, kind: "booking" | "cancellation" | "reschedule" | "reminder", nonce: string) {
  const locale = localeOf(appointment.locale);
  const content = await getContent();
  const text = copy(kind);
  const service = l3(locale, appointment.service.nameFr, appointment.service.nameNl, appointment.service.nameEn);
  const serviceLine =
    appointment.service.priceCents > 0
      ? `${service} · ${formatDuration(appointment.service.durationMin, locale)} · ${formatPrice(appointment.service.priceCents, locale)}`
      : `${service} · ${content.copy.servicesPage.consult[locale]}`;
  const when = `${formatDateLong(appointment.date, locale)} · ${formatTime(appointment.startMin)}`;
  const who = appointment.practitioner?.name ?? l3(locale, "Le studio", "Het atelier", "The studio");
  const link = `${siteUrl()}/${locale}/booking/confirmation/${appointment.manageToken}`;
  const address = `${content.contact.address}, ${content.contact.postalCity}`;
  const rows = [
    [l3(locale, "Soin", "Behandeling", "Service"), serviceLine],
    [l3(locale, "Quand", "Wanneer", "When"), when],
    [l3(locale, "Avec", "Bij", "With"), who],
    [l3(locale, "Où", "Waar", "Where"), address],
  ];
  const htmlRows = rows.map(([label, value]) => rowHtml(label, value)).join("");
  const studio = content.settings.studioName || "Level Skin Studio";
  const calEvent = {
    id: appointment.id,
    date: appointment.date,
    startMin: appointment.startMin,
    endMin: appointment.endMin,
    title: `${service} — ${studio}`,
    description: `${serviceLine}\n${l3(locale, "Avec", "Bij", "With")}: ${who}\n${l3(locale, "Référence", "Referentie", "Reference")}: ${appointment.id.slice(-8).toUpperCase()}\n${content.contact.addressNote[locale]}\n\n${link}`,
    location: address,
    url: link,
  };
  const icsUrl = `${siteUrl()}/api/appointments/calendar/${appointment.manageToken}`;
  const gcalUrl = googleCalendarUrl(calEvent);
  const calLbl = calendarLabels(locale);
  const appleIcon = `${siteUrl()}/brand/icon-apple-cal.png`;
  const googleIcon = `${siteUrl()}/brand/icon-google-cal.png`;
  const calendarButtons =
    kind === "cancellation"
      ? ""
      : `<div style="margin:22px 0 0;padding-top:18px;border-top:1px solid #e6dfd4;">` +
        `<p style="margin:0 0 10px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6f6c66;">${esc(calLbl.heading)}</p>` +
        `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>` +
        `<td style="padding:0 10px 8px 0;">` +
        `<a href="${esc(icsUrl)}" style="display:inline-block;background:#ffffff;border:1px solid #d5cdc1;border-radius:6px;padding:9px 14px;color:#1a1a18;text-decoration:none;font-size:12px;font-weight:500;letter-spacing:0.04em;line-height:1;">` +
        `<img src="${appleIcon}" width="15" height="15" alt="" style="display:inline-block;vertical-align:middle;margin-right:7px;border:0;" />` +
        `<span style="vertical-align:middle;">${esc(calLbl.apple)}</span></a>` +
        `</td>` +
        `<td style="padding:0 0 8px 0;">` +
        `<a href="${esc(gcalUrl)}" target="_blank" rel="noopener" style="display:inline-block;background:#ffffff;border:1px solid #d5cdc1;border-radius:6px;padding:9px 14px;color:#1a1a18;text-decoration:none;font-size:12px;font-weight:500;letter-spacing:0.04em;line-height:1;">` +
        `<img src="${googleIcon}" width="15" height="15" alt="" style="display:inline-block;vertical-align:middle;margin-right:7px;border:0;" />` +
        `<span style="vertical-align:middle;">${esc(calLbl.google)}</span></a>` +
        `</td>` +
        `</tr></table></div>`;
  const button =
    kind === "cancellation"
      ? ""
      : `<p style="margin:22px 0 0;"><a href="${link}" style="display:inline-block;background:#1a1a18;color:#f6f4f1;text-decoration:none;padding:12px 18px;letter-spacing:0.16em;font-size:11px;text-transform:uppercase;">${esc(l3(locale, "Voir le rendez-vous", "Afspraak bekijken", "View appointment"))}</a></p>`;
  const html = shell(
    text.title[locale],
    `${text.lead[locale].split("\n\n").map((para, i, arr) => `<p style="margin:0 0 ${i === arr.length - 1 ? 18 : 12}px;">${esc(para)}</p>`).join("")}${htmlRows}${button}${calendarButtons}<p style="margin:22px 0 0;color:#6f6c66;font-size:13px;">${esc(content.contact.addressNote[locale])}</p>`,
    locale,
  );
  const plain = [
    text.title[locale],
    "",
    text.lead[locale],
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(kind === "cancellation" ? [] : ["", link, "", `${calLbl.apple}: ${icsUrl}`, `${calLbl.google}: ${gcalUrl}`]),
    "",
    content.contact.addressNote[locale],
  ].join("\n");
  const attachments =
    kind === "booking" || kind === "reschedule"
      ? [
          {
            filename: `level-skin-studio-${appointment.date}.ics`,
            content: Buffer.from(buildIcsFile(calEvent), "utf-8"),
            contentType: "text/calendar; charset=utf-8",
          },
        ]
      : undefined;
  return deliver({
    to: appointment.customerEmail,
    subject: text.subject[locale],
    html,
    text: plain,
    idempotencyKey: `lss-${kind}-${appointment.id}-${nonce}`.replace(/[^A-Za-z0-9_-]/g, ""),
    kind,
    attachments,
  });
}

export async function sendAdminMail(appointment: MailAppointment, kind: "booking" | "cancellation" | "reschedule" | "reminder", nonce: string) {
  const content = await getContent();
  const locale = localeOf(appointment.locale);
  const to = process.env.ADMIN_EMAIL || content.contact.email;
  const serviceLine =
    appointment.service.priceCents > 0
      ? `${appointment.service.nameFr} · ${formatDuration(appointment.service.durationMin, "fr")} · ${formatPrice(appointment.service.priceCents, "fr")}`
      : `${appointment.service.nameFr} · ${formatDuration(appointment.service.durationMin, "fr")} · Sur consultation`;
  const when = `${formatDateLong(appointment.date, "fr")} · ${formatTime(appointment.startMin)} – ${formatTime(appointment.endMin)}`;
  const ref = appointment.id.slice(-8).toUpperCase();
  const phone = (appointment.customerPhone ?? "").trim() || "—";
  const notes = (appointment.notes ?? "").trim();
  const statusLabel =
    appointment.status === "CANCELLED"
      ? "Annulé"
      : appointment.status === "COMPLETED"
        ? "Terminé"
        : "Confirmé";
  const titles = {
    booking: "Nouveau rendez-vous",
    cancellation: "Rendez-vous annulé",
    reschedule: "Rendez-vous modifié",
    reminder: "Rappel envoyé à la cliente",
  } as const;
  const title = titles[kind];
  const lines: [string, string][] = [
    ["Nom complet", appointment.customerName],
    ["E-mail", appointment.customerEmail],
    ["Téléphone", phone],
    ["Langue", languageName(locale)],
    ["Soin", serviceLine],
    ["Quand", when],
    ["Avec", appointment.practitioner?.name ?? "Non attribuée"],
    ["Référence", ref],
    ["Statut", statusLabel],
  ];
  const notesHtml = notes
    ? `<p style="margin:0 0 10px;"><span style="display:block;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6f6c66;">Notes</span><span style="white-space:pre-line;">${esc(notes)}</span></p>`
    : rowHtml("Notes", "—");
  const adminLink = `${siteUrl()}/admin/appointments/${appointment.id}`;
  const html = shell(
    title,
    lines.map(([label, value]) => rowHtml(label, value)).join("") +
      notesHtml +
      `<p style="margin:22px 0 0;"><a href="${adminLink}" style="color:#1a1a18;">Ouvrir dans l'administration</a></p>`,
    "fr",
  );
  const text = [
    title,
    "",
    ...lines.map(([label, value]) => `${label}: ${value}`),
    `Notes: ${notes || "—"}`,
    "",
    adminLink,
  ].join("\n");
  return deliver({
    to,
    replyTo: appointment.customerEmail,
    subject: `${title} — ${appointment.customerName}`,
    html,
    text,
    idempotencyKey: `lss-admin-${kind}-${appointment.id}-${nonce}`.replace(/[^A-Za-z0-9_-]/g, ""),
    kind: "admin",
  });
}

export async function sendPasswordReset(to: string, locale: Locale, link: string, tokenId: string) {
  const title = l3(locale, "Nouveau mot de passe", "Nieuw wachtwoord", "New password");
  const lead = l3(
    locale,
    "Ce lien est valable deux heures. Si vous n'avez rien demandé, ignorez ce message.",
    "Deze link is twee uur geldig. Heeft u niets gevraagd, negeer dan dit bericht.",
    "This link is valid for two hours. If you did not ask for it, ignore this message.",
  );
  const label = l3(locale, "Choisir un mot de passe", "Wachtwoord kiezen", "Choose a password");
  const html = shell(
    title,
    `<p style="margin:0 0 18px;">${esc(lead)}</p><p style="margin:0;"><a href="${link}" style="display:inline-block;background:#1a1a18;color:#f6f4f1;text-decoration:none;padding:12px 18px;letter-spacing:0.16em;font-size:11px;text-transform:uppercase;">${esc(label)}</a></p>`,
    locale,
  );
  return deliver({
    to,
    subject: `${title} — Level Skin Studio`,
    html,
    text: `${title}\n${lead}\n${link}`,
    idempotencyKey: `lss-reset-${tokenId}`.replace(/[^A-Za-z0-9_-]/g, ""),
    kind: "reset",
  });
}

type ContactPayload = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  email: string;
  message: string;
  locale: Locale;
};

export async function sendContactEmails(input: ContactPayload) {
  const content = await getContent();
  const locale = input.locale;
  const fullName = `${input.firstName} ${input.lastName}`.trim();
  const adminTo = process.env.ADMIN_EMAIL || content.contact.email || "info@levelskinstudio.be";

  // 1. Branded notification to the studio (French, tagged with the visitor's chosen language).
  const adminRows = [
    ["Nom", fullName],
    ["Langue", languageName(locale)],
    ["Téléphone", input.phone],
    ["E-mail", input.email],
    ["Adresse", input.address || "—"],
  ];
  const adminHtml = shell(
    "Nouveau message",
    adminRows.map(([label, value]) => rowHtml(label, value)).join("") +
      `<p style="margin:14px 0 4px;"><span style="display:block;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6f6c66;">Message</span></p>` +
      `<p style="margin:0;white-space:pre-line;">${esc(input.message)}</p>` +
      `<p style="margin:22px 0 0;"><a href="${siteUrl()}/admin/messages" style="color:#1a1a18;">Ouvrir dans l'administration</a></p>`,
    "fr",
  );
  const adminText = [...adminRows.map(([label, value]) => `${label}: ${value}`), "", input.message].join("\n");

  // 2. Confirmation email to the visitor in their exact language (FR / NL / EN).
  const cSubject = l3(
    locale,
    "Votre message — Level Skin Studio",
    "Uw bericht — Level Skin Studio",
    "Your message — Level Skin Studio",
  );
  const cTitle = l3(locale, "Message bien reçu.", "Bericht goed ontvangen.", "Message received.");
  const cLead = l3(
    locale,
    `Merci ${input.firstName}, nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.`,
    `Bedankt ${input.firstName}, we hebben uw bericht goed ontvangen en antwoorden u zo snel mogelijk.`,
    `Thank you ${input.firstName}, we have received your message and will reply as soon as possible.`,
  );
  const cMsgLabel = l3(locale, "Votre message", "Uw bericht", "Your message");
  const cAddress = `${content.contact.address}, ${content.contact.postalCity}`;
  const customerHtml = shell(
    cTitle,
    `<p style="margin:0 0 18px;">${esc(cLead)}</p>` +
      `<p style="margin:0 0 4px;"><span style="display:block;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6f6c66;">${esc(cMsgLabel)}</span></p>` +
      `<p style="margin:0 0 18px;white-space:pre-line;color:#4f4c46;">${esc(input.message)}</p>` +
      `<p style="margin:22px 0 0;color:#6f6c66;font-size:13px;">${esc(cAddress)} · ${esc(content.contact.email)}</p>`,
    locale,
  );
  const customerText = [cTitle, "", cLead, "", `${cMsgLabel}:`, input.message, "", `${cAddress} · ${content.contact.email}`].join("\n");

  const [adminResult, customerResult] = await Promise.all([
    deliver({
      to: adminTo,
      replyTo: input.email,
      subject: `Nouveau message — ${fullName}`,
      html: adminHtml,
      text: adminText,
      idempotencyKey: `lss-contact-admin-${input.id}`.replace(/[^A-Za-z0-9_-]/g, ""),
      kind: "contact_admin",
    }),
    deliver({
      to: input.email,
      subject: cSubject,
      html: customerHtml,
      text: customerText,
      idempotencyKey: `lss-contact-customer-${input.id}`.replace(/[^A-Za-z0-9_-]/g, ""),
      kind: "contact",
    }),
  ]);
  return { adminResult, customerResult };
}
