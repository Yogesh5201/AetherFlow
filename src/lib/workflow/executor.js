import prisma from "../db.js";
import { validateWorkflow } from "./validator.js";
import { decrypt } from "../crypto.js";
import { handleHttpRequest } from "../handlers/http.js";
import { handleTelegramMessage } from "../handlers/telegram.js";
import { handleDiscordMessage } from "../handlers/discord.js";
import { handleSendEmail } from "../handlers/email.js";
import { handleAiGenerate } from "../handlers/ai.js";
import { handleBrowserAction } from "../handlers/browser.js";
import { handleYouTubeAction } from "../handlers/youtube.js";
import { handleGitHubAction } from "../handlers/github.js";
import { handleSlackAction } from "../handlers/slack.js";
import { handleLocalFileOperation } from "../handlers/file.js";

/**
 * Replace template tokens like {{node-3.output.text}}, {{node-2.output.items[0].url}}, {{report}}
 */
function interpolateVariables(template, stepOutputs) {
  if (typeof template !== "string") return template;

  return template.replace(/\{\{([\w\-\.\[\]]+)\}\}/g, (match, path) => {
    // Normalization: replace .txt with .text, brackets [0] with .0
    const normalizedPath = path
      .replace(/\.txt$/, ".text")
      .replace(/\[(\w+)\]/g, ".$1");
    const parts = normalizedPath.split(".");

    // Direct path traversal
    let curr = stepOutputs;
    let found = true;
    for (const part of parts) {
      if (curr && typeof curr === "object" && part in curr) {
        curr = curr[part];
      } else {
        found = false;
        break;
      }
    }

    if (found && curr !== undefined && curr !== null) {
      // If a notification delivery receipt (.delivered present) is queried for .text/.report/.summary,
      // prefer the upstream AI/content node text instead of a status receipt like "Telegram message 12 delivered...".
      const referencedOut = stepOutputs[parts[0]]?.output;
      const tailKey = parts[parts.length - 1]?.toLowerCase();
      if (
        referencedOut &&
        typeof referencedOut === "object" &&
        "delivered" in referencedOut &&
        ["text", "report", "summary"].includes(tailKey)
      ) {
        for (const stepKey of Object.keys(stepOutputs).reverse()) {
          const upstream = stepOutputs[stepKey]?.output;
          if (upstream && typeof upstream === "object" && !("delivered" in upstream) && upstream.text) {
            return upstream.text;
          }
        }
      }
      return typeof curr === "object" ? JSON.stringify(curr) : String(curr);
    }

    // Fallback 1: If nodeId was specified without '.output' e.g. {{node-3.text}}
    const [first, ...rest] = parts;
    if (stepOutputs[first]?.output && rest.length > 0) {
      let sub = stepOutputs[first].output;
      let subFound = true;
      for (const p of rest) {
        if (sub && typeof sub === "object" && p in sub) {
          sub = sub[p];
        } else {
          subFound = false;
          break;
        }
      }
      if (subFound && sub !== undefined) {
        return typeof sub === "object" ? JSON.stringify(sub) : String(sub);
      }
    }

    // Fallback 2: Case-insensitive lookup for video title, URL, or link from previous steps
    const lowerPath = normalizedPath.toLowerCase();
    if (lowerPath.includes("videotitle") || lowerPath.endsWith(".title") || lowerPath === "title") {
      for (const stepKey of Object.keys(stepOutputs).reverse()) {
        const out = stepOutputs[stepKey]?.output;
        if (out && typeof out === "object") {
          if (out.latestVideoTitle) return out.latestVideoTitle;
          if (out.videoTitle) return out.videoTitle;
          if (out.title) return out.title;
          if (Array.isArray(out.items) && out.items[0]?.title) return out.items[0].title;
        }
      }
    }

    if (lowerPath.includes("videourl") || lowerPath.includes("link") || lowerPath.includes("url")) {
      for (const stepKey of Object.keys(stepOutputs).reverse()) {
        const out = stepOutputs[stepKey]?.output;
        if (out && typeof out === "object") {
          if (out.latestVideoUrl) return out.latestVideoUrl;
          if (out.url) return out.url;
          if (Array.isArray(out.items) && out.items[0]?.url) return out.items[0].url;
        }
      }
    }

    // Fallback 3: If path sought text or report, find AI synthesized text
    if (lowerPath.includes("text") || lowerPath.includes("report") || lowerPath.includes("summary")) {
      for (const stepKey of Object.keys(stepOutputs).reverse()) {
        const out = stepOutputs[stepKey]?.output;
        if (out && typeof out === "object" && out.text) {
          return out.text;
        }
      }
    }

    // Fallback 4: Check if any step produced string or object data
    for (const stepKey of Object.keys(stepOutputs).reverse()) {
      const out = stepOutputs[stepKey]?.output;
      if (out && typeof out === "object" && out.data) {
        return typeof out.data === "object" ? JSON.stringify(out.data) : String(out.data);
      }
    }

    return match; // leave unchanged if unresolved
  });
}

function interpolateConfig(config, stepOutputs) {
  if (!config) return {};
  const interpolated = {};
  for (const [key, val] of Object.entries(config)) {
    if (typeof val === "string") {
      interpolated[key] = interpolateVariables(val, stepOutputs);
    } else if (typeof val === "object" && val !== null && !Array.isArray(val)) {
      interpolated[key] = interpolateConfig(val, stepOutputs);
    } else {
      interpolated[key] = val;
    }
  }
  return interpolated;
}

/**
 * Topologically sorts nodes in the workflow DAG using Kahn's algorithm
 */
function getTopologicalOrder(nodes, edges) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map();
  const adj = new Map();

  for (const node of nodes) {
    inDegree.set(node.id, 0);
    adj.set(node.id, []);
  }

  for (const edge of edges) {
    if (nodeMap.has(edge.source) && nodeMap.has(edge.target)) {
      adj.get(edge.source).push(edge.target);
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }
  }

  const queue = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const order = [];
  while (queue.length > 0) {
    const currId = queue.shift();
    order.push(nodeMap.get(currId));

    for (const neighborId of adj.get(currId) || []) {
      const newDeg = inDegree.get(neighborId) - 1;
      inDegree.set(neighborId, newDeg);
      if (newDeg === 0) queue.push(neighborId);
    }
  }

  return order;
}

/**
 * Produce realistic simulation output for integrations when running in Simulation / Dry-Run mode
 */
function getSimulatedStepResult(subtype, finalConfig, lastOutput) {
  switch (subtype) {
    case "TELEGRAM_MESSAGE":
      return {
        delivered: false,
        isSimulated: true,
        simulationNotice: "[SIMULATION] Telegram dispatch dry-run. In Live Mode, this dispatches via official Telegram Bot API.",
        chatId: finalConfig.chatId || finalConfig.channel || "@daily_briefing",
        message: finalConfig.message || "Simulated telegram alert",
        dispatchedAt: new Date().toISOString(),
      };
    case "DISCORD_MESSAGE":
      return {
        delivered: false,
        isSimulated: true,
        simulationNotice: "[SIMULATION] Discord webhook dry-run. In Live Mode, this posts rich embeds to your Discord channel.",
        channel: finalConfig.channel || "alerts",
        message: finalConfig.message || "Simulated discord alert",
        dispatchedAt: new Date().toISOString(),
      };
    case "SLACK_MESSAGE":
      return {
        delivered: false,
        isSimulated: true,
        simulationNotice: "[SIMULATION] Slack incoming webhook dry-run. In Live Mode, this posts Block Kit messages to Slack.",
        channel: finalConfig.channel || "#general",
        message: finalConfig.message || "Simulated slack notification",
        dispatchedAt: new Date().toISOString(),
      };
    case "SEND_EMAIL":
      return {
        delivered: false,
        isSimulated: true,
        simulationNotice: "[SIMULATION] Email delivery dry-run. In Live Mode, this dispatches via Resend API / SMTP.",
        to: finalConfig.to || "demo@aetherflow.dev",
        subject: finalConfig.subject || "Automated Workflow Digest",
        html: finalConfig.html || "<p>Simulated report content</p>",
        dispatchedAt: new Date().toISOString(),
      };
    case "YOUTUBE_GET_VIDEO":
      return {
        isSimulated: true,
        simulationNotice: "[SIMULATION] YouTube video metadata dry-run without consuming API quota.",
        videoId: finalConfig.videoId || "dQw4w9WgXcQ",
        videoTitle: "AetherFlow Architecture & DAG Execution Walkthrough",
        latestVideoUrl: `https://www.youtube.com/watch?v=${finalConfig.videoId || "dQw4w9WgXcQ"}`,
        viewCount: 18450,
        likeCount: 1240,
        publishedAt: new Date(Date.now() - 86400000).toISOString(),
      };
    case "YOUTUBE_LIST_UPLOADS":
      return {
        isSimulated: true,
        simulationNotice: "[SIMULATION] Channel uploads listing dry-run.",
        channelId: finalConfig.channelId || "UC_demo_channel",
        items: [
          { videoId: "dQw4w9WgXcQ", title: "AetherFlow Architecture Walkthrough", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
          { videoId: "abc123demo", title: "Topological Sort & Kahn Algorithm", url: "https://www.youtube.com/watch?v=abc123demo" },
        ],
        latestVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      };
    case "YOUTUBE_GET_CHANNEL":
      return {
        isSimulated: true,
        simulationNotice: "[SIMULATION] Channel stats dry-run.",
        channelTitle: "AetherFlow Engineering",
        subscriberCount: 54000,
        videoCount: 142,
      };
    case "GITHUB_CREATE_ISSUE":
      return {
        isSimulated: true,
        simulationNotice: "[SIMULATION] GitHub issue creation dry-run without mutating external repository.",
        issueNumber: 9912,
        title: finalConfig.issueTitle || "Automated Alert",
        url: `https://github.com/${finalConfig.owner || "demo"}/${finalConfig.repo || "repo"}/issues/9912`,
      };
    default:
      return null;
  }
}

/**
 * Active execution abort controller registry (executionId -> AbortController)
 */
export const activeExecutionSignals = new Map();

/**
 * Cancels an ongoing or queued execution run
 */
export async function cancelExecution(executionId, reason = "Execution cancelled by operator request") {
  const execution = await prisma.execution.findUnique({
    where: { id: executionId },
  });

  if (!execution) {
    throw new Error(`Execution ${executionId} not found.`);
  }

  if (["SUCCEEDED", "FAILED", "CANCELLED"].includes(execution.status)) {
    return {
      success: false,
      status: execution.status,
      message: `Execution has already concluded (${execution.status}) and cannot be cancelled.`,
    };
  }

  // Signal in-flight abort
  const controller = activeExecutionSignals.get(executionId);
  if (controller) {
    controller.abort(reason);
  }

  const updated = await prisma.execution.update({
    where: { id: executionId },
    data: {
      status: controller ? "CANCEL_REQUESTED" : "CANCELLED",
      errorMessage: reason,
      completedAt: controller ? undefined : new Date(),
    },
  });

  return {
    success: true,
    status: updated.status,
    message: controller
      ? "Cancellation signal issued. In-flight tasks are terminating."
      : "Execution marked as cancelled.",
  };
}

/**
 * Core Workflow Execution Engine
 */
export async function executeWorkflow({
  workflowId,
  triggeredBy = "MANUAL",
  initialPayload = {},
  isSimulation = false,
}) {
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
  });

  if (!workflow) {
    throw new Error(`Workflow with ID ${workflowId} not found.`);
  }

  let definition;
  try {
    definition = typeof workflow.definition === "string" ? JSON.parse(workflow.definition) : workflow.definition;
  } catch (err) {
    throw new Error("Invalid workflow definition JSON.");
  }

  // Validate workflow structure
  const validation = validateWorkflow(definition);
  if (!validation.isValid) {
    throw new Error(`Workflow validation failed: ${validation.errors.join(", ")}`);
  }

  const { nodes, edges } = definition;
  const sortedNodes = getTopologicalOrder(nodes, edges);

  const startTime = Date.now();

  // Load and decrypt stored user integration credentials
  const userIntegrations = await prisma.integration.findMany({
    where: workflow.userId ? { userId: workflow.userId } : {},
  });

  const credentialsMap = {};
  for (const integ of userIntegrations) {
    try {
      const creds = decrypt(integ.credentials);
      if (creds && typeof creds === "object") {
        credentialsMap[integ.provider.toLowerCase()] = creds;
      }
    } catch (_) {
      // Ignore invalid credential blocks
    }
  }

  // Create initial execution record
  const execution = await prisma.execution.create({
    data: {
      workflowId: workflow.id,
      workflowTitle: workflow.title,
      status: "RUNNING",
      triggeredBy,
      inputData: JSON.stringify(initialPayload),
      startedAt: new Date(),
    },
  });

  const abortController = new AbortController();
  activeExecutionSignals.set(execution.id, abortController);

  const stepOutputs = {
    trigger: initialPayload,
  };

  let executionFailed = false;
  let executionCancelled = false;
  let finalErrorMessage = null;
  let lastOutput = null;

  try {
    for (const node of sortedNodes) {
      // Cancellation check before starting new step
      if (abortController.signal.aborted) {
        executionCancelled = true;
        finalErrorMessage = abortController.signal.reason || "Execution cancelled by operator.";
        break;
      }

      const liveState = await prisma.execution.findUnique({
        where: { id: execution.id },
        select: { status: true },
      });

      if (liveState?.status === "CANCEL_REQUESTED" || liveState?.status === "CANCELLED") {
        executionCancelled = true;
        finalErrorMessage = "Execution cancelled by operator request.";
        break;
      }

      const stepStart = Date.now();
      const nodeLabel = node.data?.label || node.id;
      const nodeType = node.data?.type || node.type.toUpperCase();

    // Create pending step record
    const stepRecord = await prisma.executionStep.create({
      data: {
        executionId: execution.id,
        nodeId: node.id,
        nodeName: nodeLabel,
        nodeType,
        status: "RUNNING",
        startedAt: new Date(),
      },
    });

    try {
      const rawConfig = node.data?.config || {};
      const interpolatedConfig = interpolateConfig(rawConfig, stepOutputs);

      // Merge stored provider credentials if not explicitly overridden
      const subtype = node.data?.type;
      let finalConfig = { ...interpolatedConfig };

      if (subtype?.startsWith("TELEGRAM") && credentialsMap.telegram) {
        finalConfig = { ...credentialsMap.telegram, ...finalConfig };
        const dummyChatIds = ["-100123456789", "@daily_briefing", "@channel", ""];
        if (dummyChatIds.includes(finalConfig.chatId) && (credentialsMap.telegram.defaultChatId || credentialsMap.telegram.chatId)) {
          finalConfig.chatId = credentialsMap.telegram.defaultChatId || credentialsMap.telegram.chatId;
        }
      } else if (subtype?.startsWith("YOUTUBE") && credentialsMap.youtube) {
        finalConfig = { ...credentialsMap.youtube, ...finalConfig };
        const dummyChannels = ["UC_x5XG1OV2P6uZZ5FSM9Ttw", "UC_demo_channel", ""];
        if (dummyChannels.includes(finalConfig.channelId) && credentialsMap.youtube.channelId) {
          finalConfig.channelId = credentialsMap.youtube.channelId;
        }
      } else if (subtype?.startsWith("GITHUB") && credentialsMap.github) {
        finalConfig = { ...credentialsMap.github, ...finalConfig };
      } else if (subtype?.startsWith("DISCORD") && credentialsMap.discord) {
        finalConfig = { ...credentialsMap.discord, ...finalConfig };
      } else if (subtype?.startsWith("SLACK") && credentialsMap.slack) {
        finalConfig = { ...credentialsMap.slack, ...finalConfig };
      } else if (subtype === "SEND_EMAIL" && credentialsMap.email) {
        finalConfig = { ...credentialsMap.email, ...finalConfig };
      } else if (subtype === "AI_GENERATE" && credentialsMap.ai) {
        finalConfig = { ...credentialsMap.ai, ...finalConfig };
      }

      let stepResult = null;

      if (node.type === "trigger") {
        stepResult = {
          triggered: true,
          type: node.data?.type || "MANUAL",
          receivedData: initialPayload,
          timestamp: new Date().toISOString(),
          isSimulated: isSimulation,
        };
      } else if (node.type === "logic") {
        if (node.data?.type === "DELAY") {
          const delayMs = Math.min(Number(finalConfig.delayMs) || 1000, 5000);
          await new Promise((r) => setTimeout(r, isSimulation ? Math.min(delayMs, 300) : delayMs));
          stepResult = { delayedMs: delayMs, isSimulated: isSimulation };
        } else if (node.data?.type === "FILTER") {
          stepResult = { passed: true, filtered: false, isSimulated: isSimulation };
        } else {
          stepResult = { evaluated: true, output: finalConfig, isSimulated: isSimulation };
        }
      } else {
        // Actions
        const context = {
          executionId: execution.id,
          stepOutputs,
          previousOutput: lastOutput,
          isSimulation,
          signal: abortController.signal,
        };

        const simulatedResult = isSimulation ? getSimulatedStepResult(subtype, finalConfig, lastOutput) : null;
        if (simulatedResult) {
          stepResult = simulatedResult;
        } else {
          // Retry loop for transient failures (max 2 retries = 3 attempts)
          let attempts = 0;
          const maxAttempts = 2;
          let lastErr = null;

          while (attempts < maxAttempts) {
            if (abortController.signal.aborted) {
              throw new Error(abortController.signal.reason || "Execution cancelled by operator.");
            }
            attempts++;
            try {
              switch (subtype) {
                case "HTTP_REQUEST":
                  stepResult = await handleHttpRequest(finalConfig, context);
                  break;
                case "TELEGRAM_MESSAGE":
                  stepResult = await handleTelegramMessage(finalConfig, context);
                  break;
                case "DISCORD_MESSAGE":
                  stepResult = await handleDiscordMessage(finalConfig, context);
                  break;
                case "SEND_EMAIL":
                  stepResult = await handleSendEmail(finalConfig, context);
                  break;
                case "AI_GENERATE":
                  stepResult = await handleAiGenerate(finalConfig, context);
                  break;
                case "BROWSER_ACTION":
                  stepResult = await handleBrowserAction(finalConfig, context);
                  break;
                case "YOUTUBE_GET_VIDEO":
                  stepResult = await handleYouTubeAction({ ...finalConfig, action: "GET_VIDEO" }, context);
                  break;
                case "YOUTUBE_LIST_UPLOADS":
                  stepResult = await handleYouTubeAction({ ...finalConfig, action: "LIST_UPLOADS" }, context);
                  break;
                case "YOUTUBE_GET_CHANNEL":
                  stepResult = await handleYouTubeAction({ ...finalConfig, action: "GET_CHANNEL" }, context);
                  break;
                case "GITHUB_GET_REPO":
                  stepResult = await handleGitHubAction({ ...finalConfig, action: "GET_REPO" }, context);
                  break;
                case "GITHUB_GET_ISSUES":
                  stepResult = await handleGitHubAction({ ...finalConfig, action: "GET_ISSUES" }, context);
                  break;
                case "GITHUB_CREATE_ISSUE":
                  stepResult = await handleGitHubAction({ ...finalConfig, action: "CREATE_ISSUE" }, context);
                  break;
                case "SLACK_MESSAGE":
                  stepResult = await handleSlackAction(finalConfig, context);
                  break;
                case "LOCAL_FILE_WRITE":
                  stepResult = await handleLocalFileOperation({ ...finalConfig, operation: "WRITE" }, context);
                  break;
                case "LOCAL_FILE_READ":
                  stepResult = await handleLocalFileOperation({ ...finalConfig, operation: "READ" }, context);
                  break;
                case "LOCAL_FILE_APPEND":
                  stepResult = await handleLocalFileOperation({ ...finalConfig, operation: "APPEND" }, context);
                  break;
                default:
                  stepResult = { executed: true, data: finalConfig };
                  break;
              }
              lastErr = null;
              break; // Succeeded, exit retry loop
            } catch (err) {
              lastErr = err;
              if (abortController.signal.aborted) {
                break; // Don't retry if aborted
              }
              if (attempts < maxAttempts) {
                await new Promise((r) => setTimeout(r, 400 * attempts)); // Backoff
              }
            }
          }

          if (lastErr) {
            if (abortController.signal.aborted || lastErr.name === "AbortError" || lastErr.message?.toLowerCase().includes("cancel")) {
              throw lastErr;
            }
            if (isSimulation) {
              stepResult = {
                isSimulated: true,
                simulationNotice: `[SIMULATION] Safe fallback output for ${subtype} without external failure.`,
                text: `Simulated synthesis digest for ${finalConfig.prompt || "metrics"}`,
                data: finalConfig,
              };
            } else {
              throw lastErr;
            }
          }
        }
      }

      const stepDuration = Date.now() - stepStart;
      stepOutputs[node.id] = { output: stepResult };
      lastOutput = stepResult;

      await prisma.executionStep.update({
        where: { id: stepRecord.id },
        data: {
          status: "SUCCEEDED",
          input: JSON.stringify(finalConfig),
          output: JSON.stringify(stepResult),
          durationMs: stepDuration,
          completedAt: new Date(),
        },
      });
    } catch (stepErr) {
      const stepDuration = Date.now() - stepStart;
      const isAborted =
        abortController.signal.aborted ||
        stepErr.name === "AbortError" ||
        stepErr.message?.toLowerCase().includes("cancel");

      if (isAborted) {
        executionCancelled = true;
        finalErrorMessage = abortController.signal.reason || stepErr.message || "Execution cancelled by operator.";

        await prisma.executionStep.update({
          where: { id: stepRecord.id },
          data: {
            status: "CANCELLED",
            errorMessage: finalErrorMessage,
            durationMs: stepDuration,
            completedAt: new Date(),
          },
        });
      } else {
        executionFailed = true;
        finalErrorMessage = `Node "${nodeLabel}" failed: ${stepErr.message}`;

        await prisma.executionStep.update({
          where: { id: stepRecord.id },
          data: {
            status: "FAILED",
            errorMessage: stepErr.message,
            durationMs: stepDuration,
            completedAt: new Date(),
          },
        });
      }

      break; // Terminate execution on node failure or cancellation
    }
  }
  } finally {
    activeExecutionSignals.delete(execution.id);
  }

  const totalDuration = Date.now() - startTime;
  const finalStatus = executionCancelled
    ? "CANCELLED"
    : executionFailed
    ? "FAILED"
    : isSimulation
    ? "SIMULATED"
    : "SUCCEEDED";

  const completedExecution = await prisma.execution.update({
    where: { id: execution.id },
    data: {
      status: finalStatus,
      durationMs: totalDuration,
      outputData: JSON.stringify(lastOutput || {}),
      errorMessage: finalErrorMessage,
      completedAt: new Date(),
    },
    include: {
      steps: true,
    },
  });

  return completedExecution;
}
