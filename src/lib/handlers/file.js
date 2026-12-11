import fs from "fs/promises";
import path from "path";

const SANDBOX_BASE = path.resolve(process.cwd(), "storage", "sandbox");

/**
 * Validates and safely resolves a file path strictly inside storage/sandbox.
 * Blocks directory traversal attempts (e.g. ../../etc/passwd).
 */
function resolveSafePath(userPath) {
  if (!userPath || typeof userPath !== "string") {
    throw new Error("File Action Error: A valid filename or relative path is required.");
  }

  // Remove leading slashes and null bytes
  const sanitized = userPath.replace(/\0/g, "").replace(/^[\\\/]+/, "");
  const target = path.resolve(SANDBOX_BASE, sanitized);

  // Enforce sandbox containment
  if (!target.startsWith(SANDBOX_BASE)) {
    throw new Error(`Security Violation: Path traversal blocked. Access outside sandbox is denied (${userPath}).`);
  }

  return target;
}

export async function handleLocalFileOperation(config, context) {
  const { operation = "READ", filePath, content, encoding = "utf-8" } = config;

  const safePath = resolveSafePath(filePath);

  // Ensure sandbox directory exists
  await fs.mkdir(path.dirname(safePath), { recursive: true });

  switch (operation.toUpperCase()) {
    case "WRITE": {
      if (content === undefined || content === null) {
        throw new Error("File Action Error: 'content' parameter is required for WRITE operations.");
      }
      const dataToWrite = typeof content === "object" ? JSON.stringify(content, null, 2) : String(content);
      await fs.writeFile(safePath, dataToWrite, { encoding });
      const stats = await fs.stat(safePath);
      return {
        operation: "WRITE",
        path: path.relative(process.cwd(), safePath),
        bytesWritten: stats.size,
        timestamp: new Date().toISOString(),
      };
    }

    case "READ": {
      try {
        const raw = await fs.readFile(safePath, { encoding });
        let parsed = raw;
        if (safePath.endsWith(".json")) {
          try {
            parsed = JSON.parse(raw);
          } catch (_) {
            // Keep as string if not valid JSON
          }
        }
        const stats = await fs.stat(safePath);
        return {
          operation: "READ",
          path: path.relative(process.cwd(), safePath),
          bytes: stats.size,
          content: parsed,
          text: typeof parsed === "string" ? parsed : JSON.stringify(parsed),
        };
      } catch (err) {
        if (err.code === "ENOENT") {
          throw new Error(`File Action Error: File "${path.basename(safePath)}" does not exist in sandbox.`);
        }
        throw err;
      }
    }

    case "APPEND": {
      if (content === undefined || content === null) {
        throw new Error("File Action Error: 'content' parameter is required for APPEND operations.");
      }
      const dataToAppend = (typeof content === "object" ? JSON.stringify(content) : String(content)) + "\n";
      await fs.appendFile(safePath, dataToAppend, { encoding });
      const stats = await fs.stat(safePath);
      return {
        operation: "APPEND",
        path: path.relative(process.cwd(), safePath),
        totalBytes: stats.size,
        timestamp: new Date().toISOString(),
      };
    }

    default:
      throw new Error(`Unsupported file operation: "${operation}". Supported: READ, WRITE, APPEND.`);
  }
}
