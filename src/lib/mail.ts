import nodemailer from "nodemailer";

function getMailConfig() {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT ?? 1025);

  if (!host) return null;

  const username = process.env.MAIL_USERNAME;
  const password = process.env.MAIL_PASSWORD;

  return {
    host,
    port,
    secure: port === 465,
    auth:
      username && password && username !== "null" && password !== "null"
        ? { user: username, pass: password }
        : undefined,
  };
}

function getTransporter() {
  const config = getMailConfig();
  if (!config) return null;
  return nodemailer.createTransport(config);
}

export interface SubmissionNotificationPayload {
  clientName: string;
  submittedBy: string;
  formName: string;
  periodMonth: string;
  submittedAt: string;
  submissionId: string;
}

export async function sendSubmissionNotification(
  to: string[],
  payload: SubmissionNotificationPayload,
): Promise<void> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mail] MAIL_HOST not configured; skipping submission notification.");
    return;
  }

  const fromAddress = process.env.MAIL_FROM_ADDRESS ?? "hello@example.com";
  const fromName = process.env.MAIL_FROM_NAME ?? "Accsol Timesheet Platform";
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const submissionUrl = `${appUrl}/submissions/${payload.submissionId}`;
  const submittedDate = new Date(payload.submittedAt).toLocaleString();

  const subject = `New timesheet submission — ${payload.clientName} (${payload.periodMonth})`;
  const text = [
    "A new timesheet has been submitted.",
    "",
    `Client: ${payload.clientName}`,
    `Submitted by: ${payload.submittedBy}`,
    `Form: ${payload.formName}`,
    `Period: ${payload.periodMonth}`,
    `Submitted at: ${submittedDate}`,
    "",
    `View submission: ${submissionUrl}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"${fromName}" <${fromAddress}>`,
    to: to.join(", "),
    subject,
    text,
  });
}

export async function sendSubmissionNotifications(
  recipients: string[],
  payload: SubmissionNotificationPayload,
): Promise<void> {
  const unique = [...new Set(recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))];
  if (unique.length === 0) return;

  const results = await Promise.allSettled(
    unique.map((email) => sendSubmissionNotification([email], payload)),
  );

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[mail] Failed to send submission notification:", result.reason);
    }
  }
}
