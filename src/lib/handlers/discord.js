/**
 * Discord Webhook Action Handler.
 */
export async function handleDiscordMessage(config, context) {
  const {
    webhookUrl = process.env.DISCORD_WEBHOOK_URL,
    message,
    username = "AetherFlow Bot",
    avatarUrl,
  } = config;

  if (!webhookUrl || !webhookUrl.startsWith("https://discord.com/api/webhooks/")) {
    throw new Error(
      "Discord Action Error: A valid Discord webhook URL is required. Configure DISCORD_WEBHOOK_URL in environment or integration settings."
    );
  }

  if (!message) {
    throw new Error("Discord Action Error: Content message is required.");
  }

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: message,
      username,
      avatar_url: avatarUrl,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Discord Webhook Error: ${res.status} ${errText}`);
  }

  return {
    delivered: true,
    channel: "Discord Channel",
    text: `Discord message delivered: "${message.slice(0, 80)}"`,
    timestamp: new Date().toISOString(),
  };
}
