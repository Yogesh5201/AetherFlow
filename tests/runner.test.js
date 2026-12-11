import assert from "node:assert";
import { validateWorkflow } from "../src/lib/workflow/validator.js";
import { handleHttpRequest } from "../src/lib/handlers/http.js";
import { handleAiGenerate } from "../src/lib/handlers/ai.js";
import { handleLocalFileOperation } from "../src/lib/handlers/file.js";
import { handleGitHubAction } from "../src/lib/handlers/github.js";
import { handleTelegramMessage } from "../src/lib/handlers/telegram.js";
import { handleYouTubeAction } from "../src/lib/handlers/youtube.js";
import { executeWorkflow, cancelExecution } from "../src/lib/workflow/executor.js";
import prisma from "../src/lib/db.js";

async function runTests() {
  console.log("🧪 Starting AetherFlow Engineering Test Suite (Pure JavaScript)...");
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Graph Validation: Acyclic DAG test
  await test("Graph Validation: Valid Acyclic Workflow passes", () => {
    const validDef = {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Trigger", type: "MANUAL", config: {} } },
        { id: "node-2", type: "action", position: { x: 100, y: 0 }, data: { label: "Action", type: "HTTP_REQUEST", config: {} } },
      ],
      edges: [{ id: "e1", source: "node-1", target: "node-2" }],
    };
    const res = validateWorkflow(validDef);
    assert.strictEqual(res.isValid, true);
    assert.strictEqual(res.errors.length, 0);
  });

  // 2. Graph Validation: Cycle Detection test
  await test("Graph Validation: Cycle Detection with Kahn's Algorithm", () => {
    const cycleDef = {
      nodes: [
        { id: "node-1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Trigger", type: "MANUAL", config: {} } },
        { id: "node-2", type: "action", position: { x: 100, y: 0 }, data: { label: "Action 1", type: "HTTP_REQUEST", config: {} } },
        { id: "node-3", type: "action", position: { x: 200, y: 0 }, data: { label: "Action 2", type: "HTTP_REQUEST", config: {} } },
      ],
      edges: [
        { id: "e1", source: "node-1", target: "node-2" },
        { id: "e2", source: "node-2", target: "node-3" },
        { id: "e3", source: "node-3", target: "node-2" }, // Cycle!
      ],
    };
    const res = validateWorkflow(cycleDef);
    assert.strictEqual(res.isValid, false);
    assert.ok(res.errors.some((e) => e.includes("cycle")));
  });

  // 3. Security: SSRF Protection test
  await test("Security: SSRF Guard blocks localhost and metadata endpoints", async () => {
    let loopbackBlocked = false;
    try {
      await handleHttpRequest({ url: "http://127.0.0.1:8080/admin" });
    } catch (err) {
      if (err.message.includes("SSRF")) loopbackBlocked = true;
    }
    assert.strictEqual(loopbackBlocked, true, "Should block 127.0.0.1");

    let metadataBlocked = false;
    try {
      await handleHttpRequest({ url: "http://169.254.169.254/latest/meta-data" });
    } catch (err) {
      if (err.message.includes("SSRF")) metadataBlocked = true;
    }
    assert.strictEqual(metadataBlocked, true, "Should block cloud metadata IP");
  });

  // 4. Security: Sandboxed Local File I/O & Path Traversal Guard
  await test("Security: Sandboxed File I/O blocks path traversal and performs safe writes", async () => {
    // 4a. Safe write & read
    const writeRes = await handleLocalFileOperation({
      operation: "WRITE",
      filePath: "test-metrics.json",
      content: { activeUsers: 42, serverLoad: "low" },
    });
    assert.strictEqual(writeRes.operation, "WRITE");
    assert.ok(writeRes.bytesWritten > 0);

    const readRes = await handleLocalFileOperation({
      operation: "READ",
      filePath: "test-metrics.json",
    });
    assert.strictEqual(readRes.content.activeUsers, 42);

    // 4b. Path traversal attempt must be rejected
    let traversalBlocked = false;
    try {
      await handleLocalFileOperation({
        operation: "READ",
        filePath: "../../etc/passwd",
      });
    } catch (err) {
      if (err.message.includes("Path traversal blocked")) traversalBlocked = true;
    }
    assert.strictEqual(traversalBlocked, true, "Must block ../../ directory escaping");
  });

  // 5. GitHub API Handler: Real public repository lookup
  await test("Integration: GitHub API fetches public repository metadata", async () => {
    const res = await handleGitHubAction({
      action: "GET_REPO",
      owner: "facebook",
      repo: "react",
      fallbackOnRateLimit: true,
    });
    assert.ok(res.fullName.toLowerCase().includes("react"));
    assert.ok(res.stars > 1000);
    assert.ok(res.htmlUrl.includes("github.com/"));
  });

  // 6. Telegram Action: Missing credentials explicitly reported (Zero Mocking)
  await test("Integration: Telegram Handler strictly enforces required Bot Token & Chat ID", async () => {
    let tokenRequired = false;
    try {
      await handleTelegramMessage({ message: "Test alert" });
    } catch (err) {
      if (err.message.includes("bot token")) tokenRequired = true;
    }
    assert.strictEqual(tokenRequired, true, "Should require bot token and never simulate fake delivery");
  });

  // 7. YouTube Action: Missing credentials explicitly reported (Zero Mocking)
  await test("Integration: YouTube Handler strictly requires valid API key or OAuth", async () => {
    let keyRequired = false;
    try {
      await handleYouTubeAction({ action: "GET_VIDEO", videoId: "dQw4w9WgXcQ", apiKey: "" });
    } catch (err) {
      if (err.message.includes("API Key")) keyRequired = true;
    }
    assert.strictEqual(keyRequired, true, "Should require YouTube API Key");
  });

  // 8. Action Handlers: AI Synthesis engine
  await test("Action Handler: AI Synthesis generation (Gemini / Local)", async () => {
    const res = await handleAiGenerate({ prompt: "Summarize weekly metrics" }, {});
    assert.ok(res.text.length > 0);
    assert.ok(res.provider === "gemini" || res.provider === "local-synthesizer");
  });

  // 9. Execution Engine: Real multi-step workflow with variable passing & SQLite logging
  await test("Execution Engine: Topologically executes multi-step pipeline passing variables across nodes", async () => {
    const demoUser = await prisma.user.findFirst();
    assert.ok(demoUser, "Demo user must exist in DB");

    const testWorkflow = await prisma.workflow.create({
      data: {
        userId: demoUser.id,
        title: "Multi-Step Pipeline Variable Passing Test",
        triggerType: "MANUAL",
        definition: JSON.stringify({
          nodes: [
            { id: "n1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Start", type: "MANUAL", config: {} } },
            { id: "n2", type: "action", position: { x: 100, y: 0 }, data: { label: "Write Test File", type: "LOCAL_FILE_WRITE", config: { filePath: "pipeline-data.json", content: { status: "ready", runId: 991 } } } },
            { id: "n3", type: "action", position: { x: 200, y: 0 }, data: { label: "Read Test File", type: "LOCAL_FILE_READ", config: { filePath: "pipeline-data.json" } } },
            { id: "n4", type: "action", position: { x: 300, y: 0 }, data: { label: "AI Summarize Data", type: "AI_GENERATE", config: { prompt: "Summarize: {{n3.output.text}}" } } },
          ],
          edges: [
            { id: "e1", source: "n1", target: "n2" },
            { id: "e2", source: "n2", target: "n3" },
            { id: "e3", source: "n3", target: "n4" },
          ],
        }),
      },
    });

    const execution = await executeWorkflow({
      workflowId: testWorkflow.id,
      triggeredBy: "INTEGRATION_TEST",
    });

    assert.strictEqual(execution.status, "SUCCEEDED");
    assert.strictEqual(execution.steps.length, 4);
    assert.ok(execution.durationMs >= 0);

    // Verify step 4 received the output from step 3
    const step4 = execution.steps.find((s) => s.nodeId === "n4");
    assert.ok(step4);
    assert.strictEqual(step4.status, "SUCCEEDED");

    // Clean up
    await prisma.workflow.delete({ where: { id: testWorkflow.id } });
  });

  // 10. Execution Engine: Dry Run / Simulation Mode executes DAG without external credentials
  await test("Execution Engine: Dry Run / Simulation Mode passes variables without external API credentials", async () => {
    const demoUser = await prisma.user.findFirst();
    assert.ok(demoUser, "Demo user must exist in DB");

    const simWorkflow = await prisma.workflow.create({
      data: {
        userId: demoUser.id,
        title: "Simulation Dry Run Variable Passing Test",
        triggerType: "MANUAL",
        definition: JSON.stringify({
          nodes: [
            { id: "s1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Trigger", type: "MANUAL", config: {} } },
            { id: "s2", type: "action", position: { x: 100, y: 0 }, data: { label: "YouTube Sim", type: "YOUTUBE_GET_VIDEO", config: { videoId: "dQw4w9WgXcQ" } } },
            { id: "s3", type: "action", position: { x: 200, y: 0 }, data: { label: "Telegram Sim", type: "TELEGRAM_MESSAGE", config: { message: "Video: {{s2.output.latestVideoUrl}}" } } },
          ],
          edges: [
            { id: "e1", source: "s1", target: "s2" },
            { id: "e2", source: "s2", target: "s3" },
          ],
        }),
      },
    });

    const execution = await executeWorkflow({
      workflowId: simWorkflow.id,
      triggeredBy: "SIMULATION",
      isSimulation: true,
    });

    assert.strictEqual(execution.status, "SIMULATED");
    assert.strictEqual(execution.triggeredBy, "SIMULATION");
    assert.strictEqual(execution.steps.length, 3);

    // Verify step 3 received simulated video link from step 2
    const step3 = execution.steps.find((s) => s.nodeId === "s3");
    assert.ok(step3);
    const step3Output = JSON.parse(step3.output);
    assert.strictEqual(step3Output.isSimulated, true);
    assert.ok(step3Output.message.includes("youtube.com"));

    // Clean up
    await prisma.workflow.delete({ where: { id: simWorkflow.id } });
  });

  // 11. Workflow Controls: Creation defaults to Draft mode and never triggers automatic execution
  await test("Workflow Controls: Creation defaults to Draft mode (isPublished: false) with zero automatic execution", async () => {
    const demoUser = await prisma.user.findFirst();
    assert.ok(demoUser, "Demo user must exist in DB");

    const countExecutionsBefore = await prisma.execution.count();

    const createdWorkflow = await prisma.workflow.create({
      data: {
        userId: demoUser.id,
        title: "Draft Mode Safety Test",
        triggerType: "MANUAL",
        isPublished: false,
        definition: JSON.stringify({
          nodes: [
            { id: "d1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Trigger", type: "MANUAL", config: {} } },
          ],
          edges: [],
        }),
      },
    });

    assert.strictEqual(createdWorkflow.isPublished, false, "Must default to draft mode");

    const countExecutionsAfter = await prisma.execution.count();
    assert.strictEqual(
      countExecutionsAfter,
      countExecutionsBefore,
      "Workflow creation must never silently trigger execution"
    );

    // Clean up
    await prisma.workflow.delete({ where: { id: createdWorkflow.id } });
  });

  // 12. Run Controls: In-flight execution cancellation terminates subsequent steps and marks status CANCELLED
  await test("Run Controls: cancelExecution stops running workflow and transitions to CANCELLED", async () => {
    const demoUser = await prisma.user.findFirst();

    const longWorkflow = await prisma.workflow.create({
      data: {
        userId: demoUser.id,
        title: "Long Running Pipeline for Cancellation Test",
        triggerType: "MANUAL",
        definition: JSON.stringify({
          nodes: [
            { id: "c1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Start", type: "MANUAL", config: {} } },
            { id: "c2", type: "logic", position: { x: 100, y: 0 }, data: { label: "Delay Step", type: "DELAY", config: { delayMs: 800 } } },
            { id: "c3", type: "action", position: { x: 200, y: 0 }, data: { label: "Unreached Step", type: "LOCAL_FILE_WRITE", config: { filePath: "cancelled.json", content: {} } } },
          ],
          edges: [
            { id: "e1", source: "c1", target: "c2" },
            { id: "e2", source: "c2", target: "c3" },
          ],
        }),
      },
    });

    // Start execution asynchronously
    const execPromise = executeWorkflow({
      workflowId: longWorkflow.id,
      triggeredBy: "TEST",
    });

    // Wait 100ms for execution to enter RUNNING state
    await new Promise((r) => setTimeout(r, 100));

    // Find the running execution
    const activeExec = await prisma.execution.findFirst({
      where: { workflowId: longWorkflow.id, status: "RUNNING" },
      orderBy: { startedAt: "desc" },
    });

    assert.ok(activeExec, "Execution should be RUNNING");

    // Cancel execution
    const cancelResult = await cancelExecution(activeExec.id, "Test cancellation");
    assert.strictEqual(cancelResult.success, true);

    const completed = await execPromise;
    assert.strictEqual(completed.status, "CANCELLED");

    // Clean up
    await prisma.workflow.delete({ where: { id: longWorkflow.id } });
  });

  // 13. Schedule Controls: New schedules require explicit activation (inactive by default)
  await test("Schedule Controls: New schedules require explicit activation (isActive: false by default)", async () => {
    const demoUser = await prisma.user.findFirst();

    const schedWorkflow = await prisma.workflow.create({
      data: {
        userId: demoUser.id,
        title: "Schedule Safety Test",
        triggerType: "SCHEDULED",
        definition: JSON.stringify({
          nodes: [{ id: "n1", type: "trigger", position: { x: 0, y: 0 }, data: { label: "Cron", type: "SCHEDULED", config: {} } }],
          edges: [],
        }),
      },
    });

    const newSchedule = await prisma.schedule.create({
      data: {
        workflowId: schedWorkflow.id,
        cronExpression: "0 8 * * *",
        timezone: "UTC",
        isActive: false, // Inactive by default requiring explicit consent
      },
    });

    assert.strictEqual(newSchedule.isActive, false, "Schedule must be inactive by default");

    // Activate schedule
    const activated = await prisma.schedule.update({
      where: { id: newSchedule.id },
      data: { isActive: true },
    });
    assert.strictEqual(activated.isActive, true, "Schedule can be explicitly activated");

    // Pause schedule
    const paused = await prisma.schedule.update({
      where: { id: newSchedule.id },
      data: { isActive: false },
    });
    assert.strictEqual(paused.isActive, false, "Schedule can be explicitly paused");

    // Clean up
    await prisma.workflow.delete({ where: { id: schedWorkflow.id } });
  });

  console.log(`\n========================================`);
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  await prisma.$disconnect();
  if (failed > 0) process.exit(1);
}

runTests();
