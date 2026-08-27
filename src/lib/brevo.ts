const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export async function sendInvitationEmail({
  to,
  invitedName,
  inviterName,
  householdName,
  loginUrl,
}: {
  to: string;
  invitedName: string;
  inviterName: string;
  householdName: string;
  loginUrl: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME ?? "Cocon";

  if (!apiKey || !senderEmail) {
    console.warn("Brevo n'est pas configuré (BREVO_API_KEY / BREVO_SENDER_EMAIL manquants).");
    return { sent: false as const };
  }

  const htmlContent = `
    <div style="background:#F1E7D9;padding:32px;font-family:sans-serif;color:#2F2622">
      <div style="max-width:480px;margin:0 auto;background:#FFFBF5;border-radius:26px;padding:32px">
        <p style="font-size:22px;font-weight:700;margin:0 0 16px">Cocon</p>
        <p style="font-size:18px;line-height:1.6;margin:0 0 20px">
          Bonjour ${invitedName},<br />
          ${inviterName} t'invite à rejoindre le cocon de la famille «&nbsp;${householdName}&nbsp;».
        </p>
        <a href="${loginUrl}" style="display:inline-block;background:#C4653F;color:#FFFBF5;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:14px">
          Rejoindre le cocon
        </a>
        <p style="font-size:14px;line-height:1.5;color:#5B4B42;margin:24px 0 0">
          Sur cette page, indique ton adresse (${to}) pour recevoir ton lien de connexion.
          Seuls les invités entrent ici.
        </p>
      </div>
    </div>
  `;

  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to, name: invitedName }],
      subject: `${inviterName} t'invite dans le Cocon de la famille ${householdName}`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("Échec de l'envoi Brevo:", response.status, detail);
    return { sent: false as const };
  }

  return { sent: true as const };
}
