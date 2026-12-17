import { WorkflowDefinitionSchema } from "./schema.js";

/**
 * Deterministic Local Generator when API keys are not supplied.
 * Synthesizes valid, structured nodes and edges matching natural language instructions.
 */
function generateDeterministicWorkflow(prompt) {
  const p = prompt.toLowerCase();
  const nodes = [];
  const edges = [];
  const missingConfigs = [];

  // 1. Determine trigger (word boundaries prevent substrings like "telegram" matching "am")
  let triggerType = "MANUAL";
  let triggerLabel = "Manual Trigger";
  let triggerConfig = {};

  const hasTimePattern = /\b\d{1,2}\s*(?:am|pm)\b/i.test(p);
  if (/\b(friday|morning|daily|every|schedule|scheduled|cron)\b/i.test(p) || hasTimePattern) {
    triggerType = "SCHEDULED";
    let cron = "0 8 * * *";
    let label = "Scheduled Timer";

    const hourMatch = p.match(/\b(\d{1,2})\s*(am|pm)\b/i);
    if (hourMatch) {
      let h = parseInt(hourMatch[1], 10);
      const meridiem = hourMatch[2].toLowerCase();
      if (meridiem === "pm" && h < 12) h += 12;
      if (meridiem === "am" && h === 12) h = 0;
      cron = `0 ${h} * * *`;
      label = `Every Day at ${hourMatch[1]}:00 ${hourMatch[2].toUpperCase()}`;
    } else if (/\bfriday\b/i.test(p)) {
      cron = "0 17 * * 5";
      label = "Every Friday at 5:00 PM";
    } else if (/\bmorning\b/i.test(p)) {
      cron = "0 9 * * *";
      label = "Every Morning at 9:00 AM";
    }

    triggerLabel = label;
    triggerConfig = {
      cron,
      timezone: "UTC",
    };
  } else if (/\b(webhook|incoming event|webhook event)\b/i.test(p)) {
    triggerType = "WEBHOOK";
    triggerLabel = "Inbound Webhook Trigger";
    triggerConfig = { endpoint: "/api/v1/webhook/custom" };
  } else if (/\b(file upload|file drop|when a file|on upload|csv upload|pdf upload)\b/i.test(p)) {
    triggerType = "FILE_UPLOAD";
    triggerLabel = "On File Upload";
    triggerConfig = { allowedTypes: ["csv", "pdf", "xlsx", "json"] };
  }

  nodes.push({
    id: "node-1",
    type: "trigger",
    position: { x: 100, y: 150 },
    data: {
      label: triggerLabel,
      type: triggerType,
      config: triggerConfig,
      description: "Initiates workflow execution based on trigger conditions.",
    },
  });

  let prevNodeId = "node-1";
  let xOffset = 380;
  let nodeCount = 2;
  let youtubeNodeId = null;
  let aiNodeId = null;
  let contentNodeId = null;

  // 2. YouTube Action (e.g. "retrieve my latest YouTube video")
  if (p.includes("youtube") || p.includes("video")) {
    const ytId = `node-${nodeCount++}`;
    youtubeNodeId = ytId;
    contentNodeId = ytId;
    const isSingleVideo = p.includes("video id") || p.includes("details of video");

    nodes.push({
      id: ytId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: isSingleVideo ? "Get YouTube Video Details" : "Get Latest YouTube Uploads",
        type: isSingleVideo ? "YOUTUBE_GET_VIDEO" : "YOUTUBE_LIST_UPLOADS",
        config: isSingleVideo
          ? { videoId: "dQw4w9WgXcQ" }
          : { channelId: "UC_x5XG1OV2P6uZZ5FSM9Ttw", maxResults: 3 },
        description: "Retrieves video metadata and URL using official YouTube Data API v3.",
      },
    });

    edges.push({ id: `e-${prevNodeId}-${ytId}`, source: prevNodeId, target: ytId, animated: true });
    prevNodeId = ytId;
    xOffset += 280;
    missingConfigs.push("YouTube API Key (YOUTUBE_API_KEY) in Integrations");
  }

  // 3. GitHub Action (e.g. "retrieve GitHub repo" or "issues")
  if (p.includes("github") || p.includes("repository") || p.includes("issues")) {
    const ghId = `node-${nodeCount++}`;
    const isIssues = p.includes("issue") || p.includes("bug");

    nodes.push({
      id: ghId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: isIssues ? "Fetch GitHub Issues" : "Fetch GitHub Repository",
        type: isIssues ? "GITHUB_GET_ISSUES" : "GITHUB_GET_REPO",
        config: { owner: "facebook", repo: "react", state: "open" },
        description: "Fetches repository metadata and issues via GitHub REST API.",
      },
    });

    edges.push({ id: `e-${prevNodeId}-${ghId}`, source: prevNodeId, target: ghId, animated: true });
    prevNodeId = ghId;
    contentNodeId = ghId;
    xOffset += 280;
  }

  // 4. Local File Operation (e.g. "read file" or "save to file")
  if (p.includes("local file") || p.includes("read file") || p.includes("save to file") || p.includes("csv file")) {
    const fileId = `node-${nodeCount++}`;
    const isWrite = p.includes("write") || p.includes("save") || p.includes("store");

    nodes.push({
      id: fileId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: isWrite ? "Write to Sandboxed File" : "Read Sandboxed File",
        type: isWrite ? "LOCAL_FILE_WRITE" : "LOCAL_FILE_READ",
        config: isWrite
          ? { filePath: "reports/output.txt", content: `{{${prevNodeId}.output.text}}` }
          : { filePath: "data/input.csv" },
        description: "Secure, sandboxed file I/O inside storage/sandbox.",
      },
    });

    edges.push({ id: `e-${prevNodeId}-${fileId}`, source: prevNodeId, target: fileId, animated: true });
    prevNodeId = fileId;
    contentNodeId = fileId;
    xOffset += 280;
  }

  // 5. Data fetching / spreadsheet step
  if (p.includes("spreadsheet") || p.includes("weather") || (p.includes("data") && !p.includes("youtube"))) {
    const fetchId = `node-${nodeCount++}`;
    nodes.push({
      id: fetchId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: p.includes("spreadsheet") ? "Read Spreadsheet Data" : "Fetch REST Data",
        type: "HTTP_REQUEST",
        config: {
          url: p.includes("spreadsheet")
            ? "https://sheets.googleapis.com/v4/spreadsheets/SAMPLE_ID/values/Sheet1!A1:Z100"
            : "https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current_weather=true",
          method: "GET",
        },
        description: "Pulls structured data with SSRF egress protection.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${fetchId}`, source: prevNodeId, target: fetchId, animated: true });
    prevNodeId = fetchId;
    contentNodeId = fetchId;
    xOffset += 280;

    if (p.includes("spreadsheet")) {
      missingConfigs.push("Google Sheets API connection or OAuth credentials required.");
    }
  }

  // 6. AI Synthesis / Report Generation
  if (p.includes("report") || p.includes("generate") || p.includes("summar") || p.includes("digest") || p.includes("pdf")) {
    const aiId = `node-${nodeCount++}`;
    aiNodeId = aiId;
    contentNodeId = aiId;
    nodes.push({
      id: aiId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: p.includes("pdf") ? "Generate PDF Report" : "Synthesize AI Summary",
        type: "AI_GENERATE",
        config: {
          prompt: `Summarize the incoming dataset from ${prevNodeId} into a concise plain-text briefing (3-5 short bullet points focusing only on the key video/data titles, metrics, and insights; do NOT mention Telegram or Email delivery status).`,
          model: "gemini-2.5-flash",
        },
        description: "Synthesizes structured insights with Google Gemini 2.5 Flash.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${aiId}`, source: prevNodeId, target: aiId, animated: true });
    prevNodeId = aiId;
    xOffset += 280;
  }

  // 7. Telegram Notification
  if (p.includes("telegram")) {
    const tgId = `node-${nodeCount++}`;
    const ytSource = youtubeNodeId || contentNodeId || prevNodeId;
    const summarySource = aiNodeId || contentNodeId || prevNodeId;
    const tgMessage = youtubeNodeId
      ? aiNodeId
        ? `🎥 Latest Video Uploaded:\n\n{{${ytSource}.output.latestVideoTitle}}\n{{${ytSource}.output.latestVideoUrl}}\n\nSummary:\n{{${summarySource}.output.text}}`
        : `🎥 Latest Video Uploaded:\n\n{{${ytSource}.output.latestVideoTitle}}\n{{${ytSource}.output.latestVideoUrl}}`
      : `✅ Automation finished:\n\n{{${summarySource}.output.text}}`;

    nodes.push({
      id: tgId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: "Post to Telegram Channel",
        type: "TELEGRAM_MESSAGE",
        config: {
          chatId: "-100123456789",
          message: tgMessage,
        },
        description: "Sends message to authorized Telegram chat using official Bot API.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${tgId}`, source: prevNodeId, target: tgId, animated: true });
    prevNodeId = tgId;
    xOffset += 280;
    missingConfigs.push("Telegram Bot Token (TELEGRAM_BOT_TOKEN) and target Chat ID");
  }

  // 8. Discord Notification
  if (p.includes("discord")) {
    const discordId = `node-${nodeCount++}`;
    const summarySource = aiNodeId || contentNodeId || prevNodeId;
    nodes.push({
      id: discordId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: "Post to Discord Channel",
        type: "DISCORD_MESSAGE",
        config: {
          webhookUrl: "",
          message: youtubeNodeId
            ? `🚀 Latest YouTube Upload: {{${youtubeNodeId}.output.latestVideoTitle}}\n{{${youtubeNodeId}.output.latestVideoUrl}}\n\n{{${summarySource}.output.text}}`
            : `🚀 AetherFlow update: ${prompt.slice(0, 60)} completed.\n\n{{${summarySource}.output.text}}`,
        },
        description: "Posts rich notification embed to Discord channel.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${discordId}`, source: prevNodeId, target: discordId, animated: true });
    prevNodeId = discordId;
    xOffset += 280;
    missingConfigs.push("Discord Webhook URL in Integrations");
  }

  // 9. Slack Notification
  if (p.includes("slack")) {
    const slackId = `node-${nodeCount++}`;
    const summarySource = aiNodeId || contentNodeId || prevNodeId;
    nodes.push({
      id: slackId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: "Post to Slack",
        type: "SLACK_MESSAGE",
        config: {
          message: `AetherFlow Notification: {{${summarySource}.output.text}}`,
        },
        description: "Dispatches incoming webhook notification to Slack channel.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${slackId}`, source: prevNodeId, target: slackId, animated: true });
    prevNodeId = slackId;
    xOffset += 280;
    missingConfigs.push("Slack Webhook URL");
  }

  // 10. Email Notification
  if (p.includes("email") || p.includes("mail")) {
    const emailId = `node-${nodeCount++}`;
    const summarySource = aiNodeId || contentNodeId || prevNodeId;
    const emailHtml = youtubeNodeId
      ? `<p>Hello,</p><p>Here is your latest YouTube update and summary from AetherFlow:</p><div style="padding:14px 16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin:12px 0;"><strong>Latest Video:</strong> {{${youtubeNodeId}.output.latestVideoTitle}}<br/><a href="{{${youtubeNodeId}.output.latestVideoUrl}}" style="color:#4f46e5;">{{${youtubeNodeId}.output.latestVideoUrl}}</a></div><div style="padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin:12px 0;font-family:sans-serif;line-height:1.6;color:#1e293b;white-space:pre-wrap;">{{${summarySource}.output.text}}</div><p style="color:#64748b;font-size:12px;">Dispatched by AetherFlow Intelligent Automation Engine.</p>`
      : `<p>Hello,</p><p>Please find your automated report from AetherFlow below:</p><div style="padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin:12px 0;font-family:sans-serif;line-height:1.6;color:#1e293b;white-space:pre-wrap;">{{${summarySource}.output.text}}</div><p style="color:#64748b;font-size:12px;">Dispatched by AetherFlow Intelligent Automation Engine.</p>`;

    nodes.push({
      id: emailId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: "Send Email Report",
        type: "SEND_EMAIL",
        config: {
          to: "yk3547074@gmail.com",
          subject: youtubeNodeId
            ? `YouTube Digest: {{${youtubeNodeId}.output.latestVideoTitle}}`
            : `Automated Report: ${prompt.slice(0, 48)}`,
          html: emailHtml,
        },
        description: "Dispatches formatted HTML card with execution results via Resend/SMTP.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${emailId}`, source: prevNodeId, target: emailId, animated: true });
    prevNodeId = emailId;
    xOffset += 280;
    missingConfigs.push("Configured email address (SMTP or Resend)");
  }

  // If no action matched, add safe AI synthesis action
  if (nodes.length === 1) {
    const defaultActionId = `node-${nodeCount++}`;
    nodes.push({
      id: defaultActionId,
      type: "action",
      position: { x: xOffset, y: 150 },
      data: {
        label: "AI Synthesis & Processing",
        type: "AI_GENERATE",
        config: {
          prompt: `Process and execute task: "${prompt}"`,
          model: "gemini-2.5-flash",
        },
        description: "Analyzes inputs and prepares action results.",
      },
    });
    edges.push({ id: `e-${prevNodeId}-${defaultActionId}`, source: prevNodeId, target: defaultActionId, animated: true });
  }

  return {
    title: prompt.length > 72 ? `${prompt.slice(0, 69).trimEnd()}...` : prompt,
    description: prompt,
    triggerType,
    definition: {
      nodes,
      edges,
    },
    missingConfigs,
    provider: "local-deterministic-engine",
  };
}

/**
 * Natural Language to Workflow Generation Service
 */
export async function generateWorkflowFromPrompt(prompt) {
  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    throw new Error("Prompt cannot be empty.");
  }

  // Call deterministic generator
  const generated = generateDeterministicWorkflow(prompt.trim());

  // Validate the resulting workflow definition with Zod
  const validation = WorkflowDefinitionSchema.safeParse(generated.definition);
  if (!validation.success) {
    throw new Error(`Generated workflow schema error: ${validation.error.message}`);
  }

  return generated;
}
