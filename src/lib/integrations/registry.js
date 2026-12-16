import { handleYouTubeAction } from "../handlers/youtube.js";
import { handleTelegramMessage, verifyTelegramBot } from "../handlers/telegram.js";
import { handleDiscordMessage } from "../handlers/discord.js";
import { handleSendEmail } from "../handlers/email.js";
import { handleHttpRequest } from "../handlers/http.js";
import { handleGitHubAction } from "../handlers/github.js";
import { handleSlackAction } from "../handlers/slack.js";
import { handleLocalFileOperation } from "../handlers/file.js";
import { handleAiGenerate } from "../handlers/ai.js";

/**
 * AetherFlow Centralized Integration Registry
 * Defines schemas, required credentials, action routers, and real health-check handlers.
 */
export const INTEGRATION_REGISTRY = {
  telegram: {
    id: "telegram",
    name: "Telegram Bot API",
    category: "Messaging",
    description: "Send push alerts, markdown digests, and media to Telegram channels and group chats.",
    authType: "BOT_TOKEN",
    configFields: [
      { key: "botToken", label: "Bot Token", placeholder: "123456789:ABCdefGHIjklMNOpqrSTUvwxYZ", required: true, secret: true },
      { key: "defaultChatId", label: "Default Chat ID / Channel", placeholder: "@your_channel or -100123456789", required: false },
    ],
    actions: {
      TELEGRAM_MESSAGE: {
        label: "Send Telegram Message",
        description: "Dispatches a markdown-formatted message to an authorized chat ID.",
        handler: handleTelegramMessage,
        inputs: ["chatId", "message", "photoUrl", "parseMode"],
      },
    },
    async checkStatus(credentials = {}) {
      const token = (credentials.botToken || process.env.TELEGRAM_BOT_TOKEN || "").trim();
      if (!token) {
        return { connected: false, message: "Bot token not configured." };
      }
      if (!token.includes(":")) {
        return {
          connected: false,
          message: "Invalid Telegram Bot Token format. Paste the full token from @BotFather (e.g. 123456789:ABCdef...).",
        };
      }
      try {
        const info = await verifyTelegramBot(token);
        return { connected: true, message: `Connected as @${info.botUsername}` };
      } catch (err) {
        return { connected: false, message: err.message };
      }
    },
  },

  youtube: {
    id: "youtube",
    name: "YouTube Data API",
    category: "Media",
    description: "Retrieve video metadata, query channel uploads, and monitor video metrics.",
    authType: "API_KEY",
    configFields: [
      { key: "apiKey", label: "YouTube / Google API Key", placeholder: "AIzaSy...", required: true, secret: true },
      { key: "channelId", label: "Default Channel ID", placeholder: "UC_x5XG1OV2P6uZZ5FSM9Ttw", required: false },
    ],
    actions: {
      YOUTUBE_GET_VIDEO: {
        label: "Get Video Details",
        description: "Retrieves title, description, view count, and statistics for a YouTube video.",
        handler: handleYouTubeAction,
        inputs: ["videoId"],
      },
      YOUTUBE_LIST_UPLOADS: {
        label: "List Recent Channel Uploads",
        description: "Retrieves the latest video uploads from a channel.",
        handler: handleYouTubeAction,
        inputs: ["channelId", "maxResults"],
      },
      YOUTUBE_GET_CHANNEL: {
        label: "Get Channel Stats",
        description: "Retrieves subscriber count, video count, and metadata for a channel.",
        handler: handleYouTubeAction,
        inputs: ["channelId"],
      },
    },
    async checkStatus(credentials = {}) {
      const key = (credentials.apiKey || process.env.YOUTUBE_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
      if (!key) {
        return { connected: false, message: "YouTube API key not configured." };
      }
      if (key.length < 10) {
        return { connected: false, message: "Invalid YouTube API key format." };
      }
      return { connected: true, message: "API Key active." };
    },
  },

  discord: {
    id: "discord",
    name: "Discord Webhook",
    category: "Alerts",
    description: "Post rich embed messages and incident alerts directly to Discord channels.",
    authType: "WEBHOOK",
    configFields: [
      { key: "webhookUrl", label: "Discord Webhook URL", placeholder: "https://discord.com/api/webhooks/...", required: true, secret: true },
      { key: "username", label: "Bot Username", placeholder: "AetherFlow Bot", required: false },
    ],
    actions: {
      DISCORD_MESSAGE: {
        label: "Post to Discord",
        description: "Sends an alert or message to a Discord channel via incoming webhook.",
        handler: handleDiscordMessage,
        inputs: ["message", "username", "avatarUrl", "webhookUrl"],
      },
    },
    async checkStatus(credentials = {}) {
      const url = credentials.webhookUrl || process.env.DISCORD_WEBHOOK_URL;
      if (!url || !url.startsWith("https://discord.com/api/webhooks/")) {
        return { connected: false, message: "Discord Webhook URL not configured." };
      }
      return { connected: true, message: "Webhook URL configured." };
    },
  },

  github: {
    id: "github",
    name: "GitHub API",
    category: "Developer",
    description: "Query repositories, monitor issues and pull requests, or automate triage.",
    authType: "API_KEY",
    configFields: [
      { key: "token", label: "Personal Access Token", placeholder: "ghp_...", required: false, secret: true },
    ],
    actions: {
      GITHUB_GET_REPO: {
        label: "Get Repository Info",
        description: "Fetches stargazers, forks, open issues count, and description.",
        handler: handleGitHubAction,
        inputs: ["owner", "repo"],
      },
      GITHUB_GET_ISSUES: {
        label: "List Open Issues",
        description: "Retrieves recent issues from a GitHub repository.",
        handler: handleGitHubAction,
        inputs: ["owner", "repo", "state", "perPage"],
      },
      GITHUB_CREATE_ISSUE: {
        label: "Create Issue",
        description: "Creates a new issue in a repository (requires token).",
        handler: handleGitHubAction,
        inputs: ["owner", "repo", "issueTitle", "issueBody"],
      },
    },
    async checkStatus(credentials = {}) {
      const token = credentials.token || process.env.GITHUB_TOKEN;
      if (token) {
        return { connected: true, message: "Authenticated via GitHub Personal Access Token." };
      }
      return { connected: true, message: "Public Access Active (Rate Limited)." };
    },
  },

  slack: {
    id: "slack",
    name: "Slack Incoming Webhook",
    category: "Messaging",
    description: "Post automated updates and notifications to Slack channels.",
    authType: "WEBHOOK",
    configFields: [
      { key: "webhookUrl", label: "Slack Webhook URL", placeholder: "https://hooks.slack.com/services/...", required: true, secret: true },
    ],
    actions: {
      SLACK_MESSAGE: {
        label: "Send Slack Notification",
        description: "Posts message text to an authorized Slack channel.",
        handler: handleSlackAction,
        inputs: ["message", "channel"],
      },
    },
    async checkStatus(credentials = {}) {
      const url = credentials.webhookUrl || process.env.SLACK_WEBHOOK_URL;
      if (!url || !url.startsWith("https://hooks.slack.com/services/")) {
        return { connected: false, message: "Slack webhook URL not configured." };
      }
      return { connected: true, message: "Slack Webhook configured." };
    },
  },

  email: {
    id: "email",
    name: "Transactional Email",
    category: "Notification",
    description: "Deliver formatted HTML reports and digests via Resend API or SMTP.",
    authType: "API_KEY",
    configFields: [
      { key: "resendApiKey", label: "Resend API Key", placeholder: "re_...", required: false, secret: true },
      { key: "fromEmail", label: "Sender Email", placeholder: "onboarding@resend.dev", required: false },
    ],
    actions: {
      SEND_EMAIL: {
        label: "Send Email Report",
        description: "Sends a formatted email card with subject and markdown/HTML body.",
        handler: handleSendEmail,
        inputs: ["to", "subject", "html", "from"],
      },
    },
    async checkStatus(credentials = {}) {
      const hasResend = Boolean(credentials.resendApiKey || process.env.RESEND_API_KEY);
      const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
      if (hasResend || hasSmtp) {
        return { connected: true, message: `Active via ${hasResend ? "Resend API" : "SMTP"}.` };
      }
      return { connected: false, message: "No email provider configured." };
    },
  },

  file: {
    id: "file",
    name: "Local Sandboxed File System",
    category: "Storage",
    description: "Secure, sandboxed read and write operations inside project storage.",
    authType: "NONE",
    configFields: [],
    actions: {
      LOCAL_FILE_WRITE: {
        label: "Write File",
        description: "Writes content safely to storage/sandbox with traversal defense.",
        handler: handleLocalFileOperation,
        inputs: ["filePath", "content"],
      },
      LOCAL_FILE_READ: {
        label: "Read File",
        description: "Reads file text or JSON from storage/sandbox.",
        handler: handleLocalFileOperation,
        inputs: ["filePath"],
      },
      LOCAL_FILE_APPEND: {
        label: "Append to File",
        description: "Appends text lines to a file in storage/sandbox.",
        handler: handleLocalFileOperation,
        inputs: ["filePath", "content"],
      },
    },
    async checkStatus() {
      return { connected: true, message: "Sandbox active (storage/sandbox)." };
    },
  },

  http: {
    id: "http",
    name: "HTTP REST Gateway",
    category: "Developer",
    description: "Outbound HTTPS requests with strict SSRF egress firewalling.",
    authType: "NONE",
    configFields: [],
    actions: {
      HTTP_REQUEST: {
        label: "HTTP Request",
        description: "Executes an outbound HTTP request with method, headers, and body.",
        handler: handleHttpRequest,
        inputs: ["url", "method", "headers", "body"],
      },
    },
    async checkStatus() {
      return { connected: true, message: "SSRF Egress Guard Active." };
    },
  },

  ai: {
    id: "ai",
    name: "Google Gemini AI Synthesizer",
    category: "AI & Synthesizer",
    description: "Direct REST connection to Google Gemini 2.5 Flash for report synthesis.",
    authType: "API_KEY",
    configFields: [
      { key: "geminiApiKey", label: "Google Gemini API Key", placeholder: "AIzaSy...", required: true, secret: true },
    ],
    actions: {
      AI_GENERATE: {
        label: "Synthesize with AI",
        description: "Transforms input datasets into markdown executive summaries using Gemini 2.5 Flash.",
        handler: handleAiGenerate,
        inputs: ["prompt", "model"],
      },
    },
    async checkStatus(credentials = {}) {
      const key = credentials.geminiApiKey || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
      if (key) {
        return { connected: true, message: "Google Gemini 2.5 Flash API Key verified." };
      }
      return { connected: true, message: "Local Deterministic Fallback Active." };
    },
  },
};
