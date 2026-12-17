function formatReadableContext(previousOutput) {
  if (!previousOutput) return "";
  if (typeof previousOutput === "string") return previousOutput.trim();
  if (typeof previousOutput !== "object") return String(previousOutput);

  // YouTube uploads / channel items
  if (Array.isArray(previousOutput.items) && previousOutput.items.length > 0) {
    return previousOutput.items
      .slice(0, 3)
      .map((item, idx) => {
        const parts = [`${idx + 1}. ${item.title || "Untitled Video"}`];
        if (item.publishedAt) parts.push(`Published: ${item.publishedAt}`);
        if (item.description) parts.push(`Notes: ${String(item.description).replace(/\s+/g, " ").slice(0, 140)}`);
        return parts.join(" | ");
      })
      .join("\n");
  }

  // GitHub repository
  if (previousOutput.fullName) {
    return [
      `Repository: ${previousOutput.fullName}`,
      previousOutput.description ? `Description: ${previousOutput.description}` : null,
      previousOutput.stars !== undefined ? `Stars: ${previousOutput.stars}` : null,
      previousOutput.openIssues !== undefined ? `Open Issues: ${previousOutput.openIssues}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  // Strip noisy internal IDs / flags before formatting
  const hiddenKeys = new Set(["id", "channelId", "latestVideoId", "isSimulated", "delivered", "messageId", "thumbnail", "thumbnails"]);
  const lines = [];
  for (const [key, val] of Object.entries(previousOutput)) {
    if (hiddenKeys.has(key) || val === null || val === undefined || val === "") continue;
    lines.push(`${key}: ${typeof val === "object" ? JSON.stringify(val) : String(val)}`);
  }
  return lines.join("\n");
}

function buildHumanFallbackSummary(prompt, previousOutput) {
  if (previousOutput && typeof previousOutput === "object") {
    // Clean YouTube uploads summary (zero raw JSON, zero channel/video IDs)
    if (Array.isArray(previousOutput.items) && previousOutput.items.length > 0) {
      const latest = previousOutput.items[0];
      const others = previousOutput.items.slice(1, 3);
      const lines = [];

      const latestDesc = latest.description
        ? String(latest.description).replace(/\s+/g, " ").trim().slice(0, 140)
        : "";
      const meta = [latest.publishedAt].filter(Boolean).join(" • ");

      lines.push(`• Featured Video: ${latest.title || previousOutput.latestVideoTitle}${meta ? ` (${meta})` : ""}`);
      if (latestDesc && !latestDesc.startsWith("Channel activity:")) {
        lines.push(`• Topic: ${latestDesc}`);
      } else if (latestDesc) {
        lines.push(`• Metrics: ${latestDesc.replace("Channel activity: ", "")}`);
      }
      if (others.length > 0) {
        lines.push(`• Previous Uploads: ${others.map((v) => v.title).filter(Boolean).join(" | ")}`);
      }
      return lines.join("\n");
    }

    if (previousOutput.latestVideoTitle) {
      return `• Latest Video: ${previousOutput.latestVideoTitle}\n• Status: Ready to view.`;
    }

    if (previousOutput.fullName) {
      return [
        `• Repository: ${previousOutput.fullName}`,
        previousOutput.stars !== undefined ? `• Community Reach: ${previousOutput.stars} stars · ${previousOutput.openIssues ?? 0} open issues` : null,
        previousOutput.description ? `• Summary: ${previousOutput.description}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    }

    if (previousOutput.text) {
      return String(previousOutput.text);
    }
  }

  return `• Completed summary for: ${String(prompt).slice(0, 120)}`;
}

/**
 * AI Text & Data Synthesis Handler.
 * Supports Google Gemini, OpenAI, or smart local fallback.
 */
export async function handleAiGenerate(config, context) {
  const { prompt, systemPrompt, model = "gemini-2.5-flash", maxTokens = 1000 } = config;

  if (!prompt) {
    throw new Error("AI Action Error: 'prompt' parameter is required.");
  }

  const readableContext = formatReadableContext(context?.previousOutput);
  const formattingGuide =
    "Formatting rules: Write 2-4 concise plain-text bullet points starting with '•'. Do NOT include raw JSON, internal channel/video IDs, markdown '#' headings, '---' dividers, or delivery-status notes.";

  // 1. Google Gemini API Integration
  const geminiKey = config.geminiApiKey || config.apiKey || process.env.GEMINI_API_KEY || (process.env.OPENAI_API_KEY?.startsWith("AQ.") ? process.env.OPENAI_API_KEY : null);
  if (geminiKey) {
    try {
      const activeModel = model.includes("gemini") ? (model === "gemini-1.5-flash" ? "gemini-2.5-flash" : model) : "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${geminiKey}`;

      let fullPrompt = `${prompt}\n\n${formattingGuide}`;
      if (readableContext) {
        fullPrompt = `${prompt}\n\n${formattingGuide}\n\nSource Details:\n${readableContext}`;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                ...(systemPrompt ? [{ text: `System instruction: ${systemPrompt}\n\n` }] : []),
                { text: fullPrompt },
              ],
            },
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return {
            text,
            provider: "gemini",
            model: activeModel,
            timestamp: new Date().toISOString(),
          };
        }
      } else {
        const errText = await res.text();
        console.warn("Gemini API error response:", errText);
      }
    } catch (err) {
      console.warn("Gemini API call failed, falling back to local synthesizer:", err.message);
    }
  }

  // 2. OpenAI API Integration
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith("sk-")) {
    try {
      const openAiContent = readableContext
        ? `${prompt}\n\n${formattingGuide}\n\nSource Details:\n${readableContext}`
        : `${prompt}\n\n${formattingGuide}`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: model.includes("gpt") ? model : "gpt-4o-mini",
          messages: [
            ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
            { role: "user", content: openAiContent },
          ],
          max_tokens: maxTokens,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices[0]?.message?.content?.trim();
        return { text, provider: "openai", model };
      }
    } catch (err) {
      console.warn("OpenAI API call failed, falling back to local synthesizer:", err.message);
    }
  }

  // 3. Deterministic smart local synthesizer fallback (clean human bullets, zero raw JSON/IDs)
  const generatedText = buildHumanFallbackSummary(prompt, context?.previousOutput);

  return {
    text: generatedText,
    provider: "local-synthesizer",
    note: "Generated using built-in structured summarizer.",
  };
}
