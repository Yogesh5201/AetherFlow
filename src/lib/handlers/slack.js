/**
 * Slack Incoming Webhook Action Handler.
 */
export async function handleSlackAction(config, context) {
  const { webhookUrl = process.env.SLACK_WEBHOOK_URL, message, channel, username = "AetherFlow" } = config;

  if (!message) {
    throw new Error("Slack Action Error: 'message' text is required.");
  }

  if (!webhookUrl || !webhookUrl.startsWith("https://hooks.slack.com/services/")) {
    throw new Error(
      "Slack Integration Error: Valid SLACK_WEBHOOK_URL is required. Set SLACK_WEBHOOK_URL in environment or integration credentials."
    );
  }

  const payload = {
    text: message,
    username,
  };
  if (channel) payload.channel = channel;

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Slack API Error (${res.status}): ${errText}`);
  }

  return {
    delivered: true,
    channel: channel || "default-webhook-channel",
    timestamp: new Date().toISOString(),
    text: `Slack message dispatched: "${message.slice(0, 80)}"`,
  };
}
