/**
 * Telegram Message Action Handler.
 * Integrates with official Telegram Bot API with zero simulated fake successes.
 */
export async function handleTelegramMessage(config, context) {
  const botToken = config.botToken || config.token || config.bot_token || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = config.chatId || config.channel || config.chat_id || config.defaultChatId || process.env.TELEGRAM_CHAT_ID;
  const message = config.message;
  const photoUrl = config.photoUrl || config.photo_url;
  const parseMode = config.parseMode || "Markdown";

  if (!botToken) {
    throw new Error(
      "Telegram Action Error: Missing bot token. Configure TELEGRAM_BOT_TOKEN in .env or via Integrations."
    );
  }

  if (!chatId) {
    throw new Error(
      "Telegram Action Error: Target 'chatId' or 'channel' is required (e.g. '@channel_username' or numerical chat ID)."
    );
  }

  if (!message && !photoUrl) {
    throw new Error("Telegram Action Error: Message text or photoUrl is required.");
  }

  const endpoint = photoUrl
    ? `https://api.telegram.org/bot${botToken}/sendPhoto`
    : `https://api.telegram.org/bot${botToken}/sendMessage`;

  const payload = photoUrl
    ? {
        chat_id: chatId,
        photo: photoUrl,
        caption: message || "",
        parse_mode: parseMode,
      }
    : {
        chat_id: chatId,
        text: message,
        parse_mode: parseMode,
      };

  let res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  let result = await res.json();

  // If Markdown parsing failed (e.g., unescaped underscores in URLs or video titles), retry as plain text
  if (!result.ok && result.description && result.description.toLowerCase().includes("parse entities")) {
    const fallbackPayload = { ...payload };
    delete fallbackPayload.parse_mode;
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fallbackPayload),
    });
    result = await res.json();
  }

  if (!result.ok) {
    throw new Error(`Telegram API Error (${result.error_code}): ${result.description}`);
  }

  return {
    delivered: true,
    messageId: result.result?.message_id,
    chat: result.result?.chat?.title || result.result?.chat?.username || chatId,
    text: `Telegram message ${result.result?.message_id} delivered to ${chatId}.`,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validates Telegram Bot Token and retrieves bot username
 */
export async function verifyTelegramBot(botToken) {
  if (!botToken) throw new Error("Bot token is required.");
  const res = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram verification failed: ${data.description}`);
  }
  return {
    valid: true,
    botUsername: data.result?.username,
    botName: data.result?.first_name,
  };
}
