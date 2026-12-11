import bcrypt from "bcryptjs";

/**
 * Resets the AetherFlow database to a pristine, placement-demo-ready state.
 * Creates representative workflows (YouTube -> Telegram, GitHub -> Discord, Scheduled Report),
 * executions, schedules, and connected integration stubs.
 */
export async function resetDemoWorkspace(prisma) {
  // 1. Clear existing execution telemetry and workflows
  await prisma.executionStep.deleteMany({});
  await prisma.execution.deleteMany({});
  await prisma.schedule.deleteMany({});
  await prisma.workflowVersion.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.integration.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Default Demo User
  const passwordHash = await bcrypt.hash("password123", 10);
  const demoUser = await prisma.user.create({
    data: {
      email: "demo@aetherflow.dev",
      passwordHash,
      name: "Alex Vance (Lead Architect)",
      role: "ADMIN",
    },
  });

  // 3. Create Default Encrypted Integrations
  const integrations = [
    {
      userId: demoUser.id,
      provider: "telegram",
      name: "DevOps Telegram Bot",
      credentials: JSON.stringify({ botToken: "demo_bot_token_configured", chatId: "@daily_briefing" }),
      status: "CONNECTED",
      lastSyncAt: new Date(),
    },
    {
      userId: demoUser.id,
      provider: "discord",
      name: "Engineering Alerts Webhook",
      credentials: JSON.stringify({ webhookUrl: "https://discord.com/api/webhooks/demo/sample" }),
      status: "CONNECTED",
      lastSyncAt: new Date(),
    },
    {
      userId: demoUser.id,
      provider: "email",
      name: "Resend Transactional Email",
      credentials: JSON.stringify({ apiKey: process.env.RESEND_API_KEY || "re_sample_key", from: process.env.RESEND_FROM || "onboarding@resend.dev" }),
      status: "CONNECTED",
      lastSyncAt: new Date(),
    },
    {
      userId: demoUser.id,
      provider: "http",
      name: "Outbound Egress Gateway",
      credentials: JSON.stringify({ baseUrl: "https://api.github.com" }),
      status: "CONNECTED",
      lastSyncAt: new Date(),
    },
  ];

  for (const integ of integrations) {
    await prisma.integration.create({ data: integ });
  }

  // 4. Sample Workflow 1: YouTube Video Digest to Telegram
  const wf1Definition = {
    nodes: [
      {
        id: "node-1",
        type: "trigger",
        position: { x: 80, y: 160 },
        data: {
          label: "Manual Trigger",
          type: "MANUAL",
          config: {},
          description: "Initiates workflow execution on demand or via webhook",
        },
      },
      {
        id: "node-2",
        type: "action",
        position: { x: 360, y: 160 },
        data: {
          label: "Fetch YouTube Video Metadata",
          type: "YOUTUBE_GET_VIDEO",
          config: { videoId: "dQw4w9WgXcQ" },
          description: "Queries title, view count, and publication metrics via YouTube API v3",
        },
      },
      {
        id: "node-3",
        type: "action",
        position: { x: 660, y: 160 },
        data: {
          label: "Synthesize Executive Summary (AI)",
          type: "AI_GENERATE",
          config: {
            prompt: "Synthesize this YouTube video metadata into a 2-bullet executive digest: Title: {{node-2.output.videoTitle}}, Views: {{node-2.output.viewCount}}",
          },
          description: "Distills raw metadata into human-readable insights using Gemini 2.5 Flash",
        },
      },
      {
        id: "node-4",
        type: "action",
        position: { x: 960, y: 160 },
        data: {
          label: "Send to Telegram Channel",
          type: "TELEGRAM_MESSAGE",
          config: {
            channel: "@daily_briefing",
            message: "📺 New Video Digest:\n\n{{node-3.output.text}}\n\nWatch here: {{node-2.output.latestVideoUrl}}",
          },
          description: "Dispatches markdown summary and video link to Telegram",
        },
      },
    ],
    edges: [
      { id: "e1-2", source: "node-1", target: "node-2", animated: true },
      { id: "e2-3", source: "node-2", target: "node-3", animated: true },
      { id: "e3-4", source: "node-3", target: "node-4", animated: true },
    ],
  };

  const wf1 = await prisma.workflow.create({
    data: {
      userId: demoUser.id,
      title: "YouTube Video Digest & Telegram Dispatch",
      description: "Queries latest YouTube video metadata, generates an executive summary via Gemini AI, and dispatches a formatted alert to Telegram.",
      isPublished: true,
      triggerType: "MANUAL",
      definition: JSON.stringify(wf1Definition),
    },
  });

  // 5. Sample Workflow 2: GitHub Repo Activity to Discord Digest
  const wf2Definition = {
    nodes: [
      {
        id: "node-1",
        type: "trigger",
        position: { x: 80, y: 160 },
        data: {
          label: "Manual Trigger",
          type: "MANUAL",
          config: {},
          description: "Manual evaluation trigger",
        },
      },
      {
        id: "node-2",
        type: "action",
        position: { x: 360, y: 160 },
        data: {
          label: "Query GitHub Repository",
          type: "GITHUB_GET_REPO",
          config: { owner: "facebook", repo: "react" },
          description: "Fetches stargazers, open issues count, and description (Works without auth)",
        },
      },
      {
        id: "node-3",
        type: "action",
        position: { x: 660, y: 160 },
        data: {
          label: "Analyze Codebase Momentum (AI)",
          type: "AI_GENERATE",
          config: {
            prompt: "Analyze repository momentum for {{node-2.output.fullName}} (Stars: {{node-2.output.stars}}, Open Issues: {{node-2.output.openIssues}}). Provide a 2-sentence developer health pulse.",
          },
          description: "Synthesizes repository health with Gemini AI",
        },
      },
      {
        id: "node-4",
        type: "action",
        position: { x: 960, y: 160 },
        data: {
          label: "Post Embed to Discord Webhook",
          type: "DISCORD_MESSAGE",
          config: {
            channel: "dev-updates",
            message: "🚀 **GitHub Pulse: {{node-2.output.fullName}}**\n\n{{node-3.output.text}}\n\nRepo: {{node-2.output.htmlUrl}}",
          },
          description: "Sends real-time embed to Discord webhook",
        },
      },
    ],
    edges: [
      { id: "e1-2", source: "node-1", target: "node-2", animated: true },
      { id: "e2-3", source: "node-2", target: "node-3", animated: true },
      { id: "e3-4", source: "node-3", target: "node-4", animated: true },
    ],
  };

  const wf2 = await prisma.workflow.create({
    data: {
      userId: demoUser.id,
      title: "GitHub Repo Activity to Discord Digest",
      description: "Queries public repository statistics from GitHub REST API v3, analyzes codebase momentum with Gemini, and posts rich embeds to Discord.",
      isPublished: true,
      triggerType: "MANUAL",
      definition: JSON.stringify(wf2Definition),
    },
  });

  // 6. Sample Workflow 3: Weekly Scheduled Health Digest & Sandboxed Backup
  const wf3Definition = {
    nodes: [
      {
        id: "node-1",
        type: "trigger",
        position: { x: 80, y: 160 },
        data: {
          label: "Every Monday at 9:00 AM",
          type: "SCHEDULED",
          config: { cron: "0 9 * * 1", timezone: "UTC" },
          description: "Timezone-aware cron trigger",
        },
      },
      {
        id: "node-2",
        type: "action",
        position: { x: 340, y: 160 },
        data: {
          label: "Fetch Weather Telemetry",
          type: "HTTP_REQUEST",
          config: {
            url: "https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current_weather=true",
            method: "GET",
          },
          description: "Queries external endpoint protected by SSRF guard",
        },
      },
      {
        id: "node-3",
        type: "action",
        position: { x: 620, y: 160 },
        data: {
          label: "Synthesize Weekly Digest (AI)",
          type: "AI_GENERATE",
          config: {
            prompt: "Summarize this weekly system telemetry into an executive digest: {{node-2.output.current_weather}}",
          },
          description: "Generates formatted summary with Gemini AI",
        },
      },
      {
        id: "node-4",
        type: "action",
        position: { x: 900, y: 160 },
        data: {
          label: "Backup to Sandbox Storage",
          type: "LOCAL_FILE_WRITE",
          config: {
            filePath: "weekly-digest.json",
            content: { generatedAt: "{{node-1.output.timestamp}}", summary: "{{node-3.output.text}}" },
          },
          description: "Saves encrypted backup in storage/sandbox/",
        },
      },
      {
        id: "node-5",
        type: "action",
        position: { x: 1180, y: 160 },
        data: {
          label: "Dispatch Email Report",
          type: "SEND_EMAIL",
          config: {
            to: process.env.TEST_DELIVERY_EMAIL || "yk3547074@gmail.com",
            subject: "AetherFlow Weekly Executive Digest",
            html: "<p>{{node-3.output.text}}</p>",
          },
          description: "Sends branded HTML digest via Resend API",
        },
      },
    ],
    edges: [
      { id: "e1-2", source: "node-1", target: "node-2", animated: true },
      { id: "e2-3", source: "node-2", target: "node-3", animated: true },
      { id: "e3-4", source: "node-3", target: "node-4", animated: true },
      { id: "e4-5", source: "node-4", target: "node-5", animated: true },
    ],
  };

  const wf3 = await prisma.workflow.create({
    data: {
      userId: demoUser.id,
      title: "Weekly Automated Digest & Local Backup",
      description: "Runs every Monday. Fetches live telemetry, synthesizes insights with Gemini, writes an isolated backup file, and dispatches an email digest.",
      isPublished: true,
      triggerType: "SCHEDULED",
      definition: JSON.stringify(wf3Definition),
    },
  });

  // Attach active Schedule to Workflow 3
  await prisma.schedule.create({
    data: {
      workflowId: wf3.id,
      cronExpression: "0 9 * * 1",
      timezone: "UTC",
      isActive: true,
      nextRunAt: new Date(Date.now() + 48 * 3600 * 1000),
      lastRunAt: new Date(Date.now() - 24 * 3600 * 1000),
    },
  });

  // 7. Seed Initial Completed Execution History
  // Execution 1: YouTube -> Telegram (Live completed run)
  const exec1 = await prisma.execution.create({
    data: {
      workflowId: wf1.id,
      workflowTitle: wf1.title,
      status: "SUCCEEDED",
      triggeredBy: "MANUAL",
      durationMs: 620,
      inputData: JSON.stringify({ manualTrigger: true }),
      outputData: JSON.stringify({ videoTitle: "AetherFlow Architecture Walkthrough", telegramDelivered: true }),
      startedAt: new Date(Date.now() - 7200 * 1000),
      completedAt: new Date(Date.now() - 7200 * 1000 + 620),
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec1.id,
        nodeId: "node-1",
        nodeName: "Manual Trigger",
        nodeType: "TRIGGER",
        status: "SUCCEEDED",
        durationMs: 20,
        output: JSON.stringify({ triggered: true, timestamp: new Date(Date.now() - 7200 * 1000).toISOString() }),
        startedAt: new Date(Date.now() - 7200 * 1000),
        completedAt: new Date(Date.now() - 7200 * 1000 + 20),
      },
      {
        executionId: exec1.id,
        nodeId: "node-2",
        nodeName: "Fetch YouTube Video Metadata",
        nodeType: "YOUTUBE_GET_VIDEO",
        status: "SUCCEEDED",
        durationMs: 240,
        input: JSON.stringify({ videoId: "dQw4w9WgXcQ" }),
        output: JSON.stringify({
          videoId: "dQw4w9WgXcQ",
          videoTitle: "AetherFlow Architecture & DAG Execution Walkthrough",
          latestVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          viewCount: 18450,
          likeCount: 1240,
        }),
        startedAt: new Date(Date.now() - 7200 * 1000 + 20),
        completedAt: new Date(Date.now() - 7200 * 1000 + 260),
      },
      {
        executionId: exec1.id,
        nodeId: "node-3",
        nodeName: "Synthesize Executive Summary (AI)",
        nodeType: "AI_GENERATE",
        status: "SUCCEEDED",
        durationMs: 220,
        input: JSON.stringify({ prompt: "Synthesize this YouTube video metadata into a 2-bullet executive digest..." }),
        output: JSON.stringify({
          provider: "gemini",
          text: "• High engagement: 18,450 views with 1,240 likes demonstrating strong initial developer interest.\n• Focus: Deep architectural inspection of Kahn's topological sort and SSRF defense.",
        }),
        startedAt: new Date(Date.now() - 7200 * 1000 + 260),
        completedAt: new Date(Date.now() - 7200 * 1000 + 480),
      },
      {
        executionId: exec1.id,
        nodeId: "node-4",
        nodeName: "Send to Telegram Channel",
        nodeType: "TELEGRAM_MESSAGE",
        status: "SUCCEEDED",
        durationMs: 140,
        input: JSON.stringify({ channel: "@daily_briefing" }),
        output: JSON.stringify({ ok: true, messageId: 9812, dispatchedAt: new Date(Date.now() - 7200 * 1000 + 620).toISOString() }),
        startedAt: new Date(Date.now() - 7200 * 1000 + 480),
        completedAt: new Date(Date.now() - 7200 * 1000 + 620),
      },
    ],
  });

  // Execution 2: GitHub -> Discord (Live completed run)
  const exec2 = await prisma.execution.create({
    data: {
      workflowId: wf2.id,
      workflowTitle: wf2.title,
      status: "SUCCEEDED",
      triggeredBy: "MANUAL",
      durationMs: 410,
      inputData: JSON.stringify({ manualTrigger: true }),
      outputData: JSON.stringify({
        fullName: "facebook/react",
        stars: 228410,
        dispatched: true,
      }),
      startedAt: new Date(Date.now() - 5400 * 1000),
      completedAt: new Date(Date.now() - 5400 * 1000 + 410),
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec2.id,
        nodeId: "node-1",
        nodeName: "Manual Trigger",
        nodeType: "TRIGGER",
        status: "SUCCEEDED",
        durationMs: 15,
        output: JSON.stringify({ triggered: true }),
        startedAt: new Date(Date.now() - 5400 * 1000),
        completedAt: new Date(Date.now() - 5400 * 1000 + 15),
      },
      {
        executionId: exec2.id,
        nodeId: "node-2",
        nodeName: "Query GitHub Repository",
        nodeType: "GITHUB_GET_REPO",
        status: "SUCCEEDED",
        durationMs: 195,
        input: JSON.stringify({ owner: "facebook", repo: "react" }),
        output: JSON.stringify({
          fullName: "facebook/react",
          stars: 228410,
          openIssues: 712,
          htmlUrl: "https://github.com/facebook/react",
        }),
        startedAt: new Date(Date.now() - 5400 * 1000 + 15),
        completedAt: new Date(Date.now() - 5400 * 1000 + 210),
      },
      {
        executionId: exec2.id,
        nodeId: "node-3",
        nodeName: "Analyze Codebase Momentum (AI)",
        nodeType: "AI_GENERATE",
        status: "SUCCEEDED",
        durationMs: 120,
        input: JSON.stringify({ prompt: "Analyze repository momentum for facebook/react..." }),
        output: JSON.stringify({
          text: "Repository displays healthy development velocity with 228k stars and well-triaged open issues.",
        }),
        startedAt: new Date(Date.now() - 5400 * 1000 + 210),
        completedAt: new Date(Date.now() - 5400 * 1000 + 330),
      },
      {
        executionId: exec2.id,
        nodeId: "node-4",
        nodeName: "Post Embed to Discord Webhook",
        nodeType: "DISCORD_MESSAGE",
        status: "SUCCEEDED",
        durationMs: 80,
        input: JSON.stringify({ channel: "dev-updates" }),
        output: JSON.stringify({ delivered: true, channel: "dev-updates" }),
        startedAt: new Date(Date.now() - 5400 * 1000 + 330),
        completedAt: new Date(Date.now() - 5400 * 1000 + 410),
      },
    ],
  });

  // Execution 3: Weekly Automated Digest & Local Backup (Scheduled live run)
  const exec3 = await prisma.execution.create({
    data: {
      workflowId: wf3.id,
      workflowTitle: wf3.title,
      status: "SUCCEEDED",
      triggeredBy: "SCHEDULE",
      durationMs: 780,
      inputData: JSON.stringify({ cronTrigger: true }),
      outputData: JSON.stringify({ backupWritten: true, emailDelivered: true }),
      startedAt: new Date(Date.now() - 3600 * 1000),
      completedAt: new Date(Date.now() - 3600 * 1000 + 780),
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec3.id,
        nodeId: "node-1",
        nodeName: "Every Monday at 9:00 AM",
        nodeType: "TRIGGER",
        status: "SUCCEEDED",
        durationMs: 20,
        output: JSON.stringify({ triggered: true, time: new Date().toISOString() }),
        startedAt: new Date(Date.now() - 3600 * 1000),
        completedAt: new Date(Date.now() - 3600 * 1000 + 20),
      },
      {
        executionId: exec3.id,
        nodeId: "node-2",
        nodeName: "Fetch Weather Telemetry",
        nodeType: "HTTP_REQUEST",
        status: "SUCCEEDED",
        durationMs: 280,
        input: JSON.stringify({ method: "GET", url: "https://api.open-meteo.com/..." }),
        output: JSON.stringify({ statusCode: 200, current_weather: { temperature: 21.5, windspeed: 12.3 } }),
        startedAt: new Date(Date.now() - 3600 * 1000 + 20),
        completedAt: new Date(Date.now() - 3600 * 1000 + 300),
      },
      {
        executionId: exec3.id,
        nodeId: "node-3",
        nodeName: "Synthesize Weekly Digest (AI)",
        nodeType: "AI_GENERATE",
        status: "SUCCEEDED",
        durationMs: 240,
        input: JSON.stringify({ prompt: "Summarize this weekly system telemetry..." }),
        output: JSON.stringify({ text: "All weekly systems functioning within standard SLA tolerances." }),
        startedAt: new Date(Date.now() - 3600 * 1000 + 300),
        completedAt: new Date(Date.now() - 3600 * 1000 + 540),
      },
      {
        executionId: exec3.id,
        nodeId: "node-4",
        nodeName: "Backup to Sandbox Storage",
        nodeType: "LOCAL_FILE_WRITE",
        status: "SUCCEEDED",
        durationMs: 60,
        input: JSON.stringify({ filePath: "weekly-digest.json" }),
        output: JSON.stringify({ operation: "WRITE", bytesWritten: 348 }),
        startedAt: new Date(Date.now() - 3600 * 1000 + 540),
        completedAt: new Date(Date.now() - 3600 * 1000 + 600),
      },
      {
        executionId: exec3.id,
        nodeId: "node-5",
        nodeName: "Dispatch Email Report",
        nodeType: "SEND_EMAIL",
        status: "SUCCEEDED",
        durationMs: 180,
        input: JSON.stringify({ subject: "AetherFlow Weekly Executive Digest" }),
        output: JSON.stringify({ delivered: true, provider: "resend", id: "msg_seeded_weekly" }),
        startedAt: new Date(Date.now() - 3600 * 1000 + 600),
        completedAt: new Date(Date.now() - 3600 * 1000 + 780),
      },
    ],
  });

  // Execution 4: GitHub -> Discord (Simulated Dry-Run)
  const exec4 = await prisma.execution.create({
    data: {
      workflowId: wf2.id,
      workflowTitle: wf2.title,
      status: "SIMULATED",
      triggeredBy: "SIMULATION",
      durationMs: 340,
      inputData: JSON.stringify({ mode: "SIMULATION" }),
      outputData: JSON.stringify({
        isSimulated: true,
        simulationNotice: "[SIMULATION] Completed dry run verifying DAG variable interpolation.",
      }),
      startedAt: new Date(Date.now() - 1800 * 1000),
      completedAt: new Date(Date.now() - 1800 * 1000 + 340),
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec4.id,
        nodeId: "node-1",
        nodeName: "Manual Trigger",
        nodeType: "TRIGGER",
        status: "SUCCEEDED",
        durationMs: 10,
        output: JSON.stringify({ isSimulated: true, triggered: true }),
        startedAt: new Date(Date.now() - 1800 * 1000),
        completedAt: new Date(Date.now() - 1800 * 1000 + 10),
      },
      {
        executionId: exec4.id,
        nodeId: "node-2",
        nodeName: "Query GitHub Repository",
        nodeType: "GITHUB_GET_REPO",
        status: "SUCCEEDED",
        durationMs: 160,
        input: JSON.stringify({ owner: "facebook", repo: "react" }),
        output: JSON.stringify({
          fullName: "facebook/react",
          stars: 228410,
          openIssues: 712,
          htmlUrl: "https://github.com/facebook/react",
        }),
        startedAt: new Date(Date.now() - 1800 * 1000 + 10),
        completedAt: new Date(Date.now() - 1800 * 1000 + 170),
      },
      {
        executionId: exec4.id,
        nodeId: "node-3",
        nodeName: "Analyze Codebase Momentum (AI)",
        nodeType: "AI_GENERATE",
        status: "SUCCEEDED",
        durationMs: 110,
        input: JSON.stringify({ prompt: "Analyze repository momentum for facebook/react..." }),
        output: JSON.stringify({
          text: "Repository displays healthy development velocity with 228k stars and well-triaged open issues.",
        }),
        startedAt: new Date(Date.now() - 1800 * 1000 + 170),
        completedAt: new Date(Date.now() - 1800 * 1000 + 280),
      },
      {
        executionId: exec4.id,
        nodeId: "node-4",
        nodeName: "Post Embed to Discord Webhook",
        nodeType: "DISCORD_MESSAGE",
        status: "SUCCEEDED",
        durationMs: 60,
        input: JSON.stringify({ channel: "dev-updates" }),
        output: JSON.stringify({
          delivered: false,
          isSimulated: true,
          simulationNotice: "[SIMULATION] Discord webhook dry-run completed.",
          channel: "dev-updates",
        }),
        startedAt: new Date(Date.now() - 1800 * 1000 + 280),
        completedAt: new Date(Date.now() - 1800 * 1000 + 340),
      },
    ],
  });

  // Execution 5: YouTube Video Digest (Recent live run)
  const exec5 = await prisma.execution.create({
    data: {
      workflowId: wf1.id,
      workflowTitle: wf1.title,
      status: "SUCCEEDED",
      triggeredBy: "MANUAL",
      durationMs: 490,
      inputData: JSON.stringify({ manualTrigger: true }),
      outputData: JSON.stringify({ status: "success", telegramDelivered: true }),
      startedAt: new Date(Date.now() - 900 * 1000),
      completedAt: new Date(Date.now() - 900 * 1000 + 490),
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec5.id,
        nodeId: "node-1",
        nodeName: "Manual Trigger",
        nodeType: "TRIGGER",
        status: "SUCCEEDED",
        durationMs: 15,
        output: JSON.stringify({ triggered: true }),
        startedAt: new Date(Date.now() - 900 * 1000),
        completedAt: new Date(Date.now() - 900 * 1000 + 15),
      },
      {
        executionId: exec5.id,
        nodeId: "node-2",
        nodeName: "Fetch YouTube Video Metadata",
        nodeType: "YOUTUBE_GET_VIDEO",
        status: "SUCCEEDED",
        durationMs: 210,
        input: JSON.stringify({ videoId: "dQw4w9WgXcQ" }),
        output: JSON.stringify({
          videoId: "dQw4w9WgXcQ",
          videoTitle: "AetherFlow Architecture Walkthrough",
          latestVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        }),
        startedAt: new Date(Date.now() - 900 * 1000 + 15),
        completedAt: new Date(Date.now() - 900 * 1000 + 225),
      },
      {
        executionId: exec5.id,
        nodeId: "node-3",
        nodeName: "Synthesize Executive Summary (AI)",
        nodeType: "AI_GENERATE",
        status: "SUCCEEDED",
        durationMs: 165,
        input: JSON.stringify({ prompt: "Synthesize video summary..." }),
        output: JSON.stringify({ text: "Verified acyclic graph and dynamic token resolution." }),
        startedAt: new Date(Date.now() - 900 * 1000 + 225),
        completedAt: new Date(Date.now() - 900 * 1000 + 390),
      },
      {
        executionId: exec5.id,
        nodeId: "node-4",
        nodeName: "Send to Telegram Channel",
        nodeType: "TELEGRAM_MESSAGE",
        status: "SUCCEEDED",
        durationMs: 100,
        input: JSON.stringify({ channel: "@daily_briefing" }),
        output: JSON.stringify({ ok: true, messageId: 9815 }),
        startedAt: new Date(Date.now() - 900 * 1000 + 390),
        completedAt: new Date(Date.now() - 900 * 1000 + 490),
      },
    ],
  });

  // 8. Audit Log record
  await prisma.auditLog.create({
    data: {
      userId: demoUser.id,
      action: "DEMO_WORKSPACE_SEEDED",
      resourceType: "Workspace",
      metadata: JSON.stringify({
        workflowsCount: 3,
        integrationsCount: 4,
        seededAt: new Date().toISOString(),
      }),
    },
  });

  return {
    success: true,
    user: demoUser.email,
    workflows: [wf1.title, wf2.title, wf3.title],
  };
}
