
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendWorkspaceInvitation({
  email,
  workspaceName,
  inviteUrl,
  inviterName,
}: {
  email: string;
  workspaceName: string;
  inviteUrl: string;
  inviterName: string;
}) {
  if (!resend) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || "TeamOS AI <onboarding@resend.dev>",
    to: email,
    subject: `You've been invited to ${workspaceName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
        <h2>You're invited to TeamOS AI</h2>
        <p>${inviterName} invited you to join <strong>${workspaceName}</strong>.</p>
        <p>Join the workspace and start collaborating with your team.</p>
        <a href="${inviteUrl}"
          style="display:inline-block;background:#8065f6;color:white;padding:12px 22px;text-decoration:none;border-radius:8px">
          Accept invitation
        </a>
        <p>This invitation link expires according to your workspace invitation settings.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
