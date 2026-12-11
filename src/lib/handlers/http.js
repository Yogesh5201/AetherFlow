/**
 * HTTP Action Handler with strict SSRF protection.
 * Blocks private IPs, loopback, and cloud metadata services.
 */
export function isBlockedHost(hostname) {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "169.254.169.254" || // AWS / GCP metadata
    lower === "metadata.google.internal"
  ) {
    return true;
  }

  // Check IPv4 private ranges: 10.x.x.x, 192.168.x.x, 172.16.x.x - 172.31.x.x
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = lower.match(ipv4Regex);
  if (match) {
    const [_, a, b] = match.map(Number);
    if (a === 10) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
  }

  return false;
}

/**
 * Escapes HTML entities for safe inclusion in email tables.
 */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Parses CSV text taking into account quoted fields and newlines.
 */
function parseCsv(csvText) {
  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      currentRow.push(currentField.trim());
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }
  return rows;
}

/**
 * Formats CSV text into an elegant, responsive HTML table for email reports.
 */
function formatCsvToHtmlTable(csvText) {
  const rows = parseCsv(csvText);
  if (!rows || rows.length === 0) return "";

  const headers = rows[0];
  const dataRows = rows.slice(1).filter((r) => r.some((cell) => cell.length > 0));

  let html = `<div style="margin: 16px 0; overflow-x: auto; -webkit-overflow-scrolling: touch;">`;
  html += `<table style="width: 100%; border-collapse: collapse; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; text-align: left; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">`;

  // Header row
  html += `<thead><tr style="background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff;">`;
  for (const h of headers) {
    html += `<th style="padding: 12px 14px; font-weight: 700; font-size: 12px; letter-spacing: 0.03em; text-transform: uppercase; border-bottom: 2px solid #312e81;">${escapeHtml(h || "Column")}</th>`;
  }
  html += `</tr></thead>`;

  // Body rows
  html += `<tbody>`;
  dataRows.forEach((row, idx) => {
    const bg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
    html += `<tr style="background-color: ${bg}; border-bottom: 1px solid #e2e8f0;">`;
    for (let c = 0; c < headers.length; c++) {
      const val = row[c] || "";
      let cellHtml = escapeHtml(val).replace(/\n/g, "<br/>");

      // Auto-link websites and emails
      const trimmed = val.trim();
      if (
        (trimmed.startsWith("http://") ||
          trimmed.startsWith("https://") ||
          trimmed.includes(".com") ||
          trimmed.includes(".org")) &&
        !trimmed.includes(" ")
      ) {
        const href = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
        cellHtml = `<a href="${href}" target="_blank" style="color: #4f46e5; font-weight: 500; text-decoration: underline; word-break: break-all;">${escapeHtml(trimmed)}</a>`;
      } else if (trimmed.includes("@") && !trimmed.includes(" ")) {
        cellHtml = `<a href="mailto:${trimmed}" style="color: #0284c7; text-decoration: underline;">${escapeHtml(trimmed)}</a>`;
      }

      html += `<td style="padding: 10px 14px; color: #334155; line-height: 1.5; vertical-align: top;">${cellHtml || '<span style="color:#94a3b8;font-style:italic;">—</span>'}</td>`;
    }
    html += `</tr>`;
  });
  html += `</tbody></table></div>`;

  return html;
}

export async function handleHttpRequest(config, context) {
  const { url, method = "GET", headers = {}, body } = config;

  if (!url) {
    throw new Error("HTTP Action Error: Missing required 'url' parameter.");
  }

  // Google Sheets URL Normalization:
  // Convert browser editing URLs (/edit...) into clean CSV export endpoints
  let requestUrl = url;
  if (
    requestUrl.includes("docs.google.com/spreadsheets/d/") &&
    method.toUpperCase() === "GET"
  ) {
    const match = requestUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match) {
      const sheetId = match[1];
      requestUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
    }
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(requestUrl);
  } catch (err) {
    throw new Error(`Invalid URL format: ${requestUrl}`);
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error(`Unsupported protocol: ${parsedUrl.protocol}. Only http and https are allowed.`);
  }

  // SSRF Protection
  if (isBlockedHost(parsedUrl.hostname)) {
    throw new Error(
      `Security Alert: SSRF blocked access to protected address (${parsedUrl.hostname}). Requests to local or private networks are prohibited.`
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  if (context?.signal) {
    if (context.signal.aborted) {
      clearTimeout(timeoutId);
      throw new Error("HTTP request aborted: Workflow execution was cancelled.");
    }
    context.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const fetchOptions = {
      method: method.toUpperCase(),
      headers: {
        "User-Agent": "AetherFlow-Automation-Engine/1.0",
        "Accept": "text/csv, application/json, text/plain, */*",
        ...headers,
      },
      signal: controller.signal,
    };

    if (body && (method === "POST" || method === "PUT" || method === "PATCH")) {
      fetchOptions.body = typeof body === "object" ? JSON.stringify(body) : String(body);
      if (!fetchOptions.headers["Content-Type"]) {
        fetchOptions.headers["Content-Type"] = "application/json";
      }
    }

    const res = await fetch(requestUrl, fetchOptions);
    clearTimeout(timeoutId);

    const contentType = res.headers.get("content-type") || "";
    let data;
    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text();
    }

    // Auto-detect CSV tabular data and format into structured table
    const isCsv =
      contentType.includes("csv") ||
      (typeof data === "string" &&
        (data.includes(",") || data.includes("\t")) &&
        data.includes("\n") &&
        !data.includes("<!DOCTYPE") &&
        !data.includes("<html"));

    let tableHtml = null;
    let formattedText = null;

    if (isCsv && typeof data === "string") {
      tableHtml = formatCsvToHtmlTable(data);
      formattedText = tableHtml; // Populates {{node.output.text}} with the styled HTML table!
    } else if (typeof data === "object") {
      formattedText = JSON.stringify(data, null, 2);
    } else {
      formattedText = String(data);
    }

    return {
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      data,
      text: formattedText,
      html: tableHtml,
      contentType,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error(`HTTP request timed out after 10000ms: ${requestUrl}`);
    }
    throw new Error(`HTTP Request failed: ${err.message}`);
  }
}
