import nodemailer from "nodemailer";

/**
 * Converts markdown text (headers, bold, lists, newlines) into clean, styled HTML for emails.
 */
function markdownToStyledHtml(content) {
  if (!content || typeof content !== "string") return "";

  // 1. If it's a full HTML document (e.g. from an external web app), strip out html, head, scripts, and styles
  if (content.includes("<!DOCTYPE") || content.includes("<html")) {
    const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let extracted = bodyMatch ? bodyMatch[1] : content;
    extracted = extracted
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
      .replace(/<head[\s\S]*?<\/head>/gi, "")
      .replace(/<\/?(html|body|doctype)[^>]*>/gi, "");
    content = extracted.trim();
  }

  // 2. Check if content is already structured rich HTML (contains tags like <div, <p, <table, <a, <span, <ul, <ol)
  const isHtml = /<([a-z][a-z0-9]*)\b[^>]*>/i.test(content);
  if (isHtml) {
    return content;
  }

  // 3. Escape HTML entities for raw markdown / plain text
  let html = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Bold: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong style="color: #0f172a; font-weight: 600;">$1</strong>');

  // Headings: ### Header or ## Header
  html = html.replace(/^###\s+(.*$)/gim, '<h4 style="margin: 16px 0 6px 0; color: #1e293b; font-size: 15px; font-weight: 600;">$1</h4>');
  html = html.replace(/^##\s+(.*$)/gim, '<h3 style="margin: 20px 0 8px 0; color: #0f172a; font-size: 17px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">$1</h3>');
  html = html.replace(/^#\s+(.*$)/gim, '<h2 style="margin: 20px 0 8px 0; color: #0f172a; font-size: 19px; font-weight: 800;">$1</h2>');

  // Bullet points: * item or - item
  html = html.replace(/^\s*[\*\-]\s+(.*$)/gim, '<div style="margin: 4px 0; padding-left: 12px;">• $1</div>');

  // Numbered list: 1. item
  html = html.replace(/^\s*(\d+)\.\s+(.*$)/gim, '<div style="margin: 6px 0; padding-left: 8px;"><strong style="color: #4f46e5;">$1.</strong> $2</div>');

  // Paragraph breaks
  html = html.replace(/\n\n+/g, '</div><div style="margin: 12px 0; line-height: 1.65; color: #334155;">');
  html = html.replace(/\n/g, "<br/>");

  return `<div style="margin: 12px 0; line-height: 1.65; color: #334155;">${html}</div>`;
}

/**
 * Wraps content in a responsive, beautifully styled modern email template.
 */
function wrapInEmailTemplate(contentHtml, subject) {
  const formattedBody = markdownToStyledHtml(contentHtml);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject || "AetherFlow Report"}</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); padding: 24px 28px; color: #ffffff;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 20px; font-weight: 800; letter-spacing: -0.02em;">AetherFlow</span>
      </div>
      <p style="margin: 6px 0 0 0; font-size: 13px; color: #e0e7ff; font-weight: 400;">
        ${subject || "Automated Workflow Execution Report"}
      </p>
    </div>

    <!-- Main Content Area -->
    <div style="padding: 28px; font-size: 14px; line-height: 1.65; color: #1e293b;">
      ${formattedBody}
    </div>

    <!-- Footer -->
    <div style="background-color: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #64748b;">
      <p style="margin: 0;">This email was generated automatically by your <strong>AetherFlow</strong> pipeline.</p>
      <p style="margin: 4px 0 0 0; font-family: monospace; font-size: 10px; color: #94a3b8;">Timestamp: ${new Date().toUTCString()}</p>
    </div>

  </div>
</body>
</html>`;
}

/**
 * Transactional Email Action Handler.
 */
export async function handleSendEmail(config, context) {
  const { to, subject, html, text, from } = config;

  if (!to || (!html && !text)) {
    throw new Error("Email Action Error: Missing required recipient 'to' or message body.");
  }

  // Validate recipient format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(to.trim())) {
    throw new Error(`Invalid recipient email address: "${to}"`);
  }

  const recipient = to.trim();
  const mailSubject = subject || "AetherFlow Automated Notification";
  const rawContent = html || text;
  const wrappedHtml = wrapInEmailTemplate(rawContent, mailSubject);

  // 1. Try Resend API if resendApiKey (from Integrations) or RESEND_API_KEY is available
  const resendApiKey = config.resendApiKey || config.apiKey || process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      let fromAddress = from || config.fromEmail || process.env.RESEND_FROM || "onboarding@resend.dev";
      // If fromAddress uses an unverified placeholder domain like aetherflow.dev or example.com,
      // fallback to the verified Resend sender (onboarding@resend.dev) to ensure deliverability
      if (
        fromAddress.toLowerCase().includes("@aetherflow.dev") ||
        fromAddress.toLowerCase().includes("@example.com")
      ) {
        fromAddress = process.env.RESEND_FROM || "onboarding@resend.dev";
      }

      let res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          subject: mailSubject,
          html: wrappedHtml,
        }),
      });

      let data = await res.json();

      // If Resend fails due to unverified domain, auto-retry once with verified onboarding@resend.dev
      if (
        !res.ok &&
        data?.message?.toLowerCase().includes("domain is not verified") &&
        fromAddress !== "onboarding@resend.dev"
      ) {
        fromAddress = "onboarding@resend.dev";
        res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [recipient],
            subject: mailSubject,
            html: wrappedHtml,
          }),
        });
        data = await res.json();
      }

      if (!res.ok) {
        throw new Error(data.message || `Resend API Error (${res.status})`);
      }

      return {
        delivered: true,
        provider: "resend",
        mode: "LIVE",
        id: data.id,
        recipient,
        from: fromAddress,
        subject: mailSubject,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error("Resend delivery failed:", err.message);
      throw new Error(`Email Delivery Failed (Resend): ${err.message}`);
    }
  }

  // 2. Try SMTP if SMTP_HOST and SMTP_USER are configured
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = Number(process.env.SMTP_PORT) || 587;

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const senderFrom = from || process.env.SMTP_FROM || `AetherFlow <${smtpUser}>`;

      const info = await transporter.sendMail({
        from: senderFrom,
        to: recipient,
        subject: mailSubject,
        html: wrappedHtml,
        text: text || rawContent.replace(/<[^>]*>?/gm, ""),
      });

      return {
        delivered: true,
        provider: "smtp",
        mode: "LIVE",
        messageId: info.messageId,
        recipient,
        from: senderFrom,
        subject: mailSubject,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error("SMTP delivery failed:", err.message);
      throw new Error(`Email Delivery Failed (SMTP): ${err.message}`);
    }
  }

  // 3. Transparent Sandbox Fallback
  return {
    delivered: false,
    mode: "SANDBOX_SIMULATION",
    recipient,
    subject: mailSubject,
    message: "Email simulated in local sandbox. Real email was NOT dispatched to internet.",
    actionRequired: "To receive actual emails to your inbox, configure SMTP_USER & SMTP_PASS or RESEND_API_KEY in your .env file.",
    timestamp: new Date().toISOString(),
  };
}
