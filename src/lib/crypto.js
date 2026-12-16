import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const RAW_KEY = process.env.ENCRYPTION_KEY || "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const SECRET_KEY = /^[0-9a-fA-F]{64}$/.test(RAW_KEY)
  ? Buffer.from(RAW_KEY, "hex")
  : crypto.createHash("sha256").update(RAW_KEY).digest();

export function encrypt(text) {
  if (!text) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);
  let encrypted = cipher.update(typeof text === "object" ? JSON.stringify(text) : String(text), "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decrypt(encryptedText) {
  if (!encryptedText) return null;
  try {
    const parts = encryptedText.split(":");
    // If not standard iv:authTag:encrypted hex format, return parsed JSON or text
    if (parts.length !== 3) {
      try { return JSON.parse(encryptedText); } catch { return encryptedText; }
    }
    const [ivHex, authTagHex, encryptedData] = parts;
    if (ivHex.length !== 24 || authTagHex.length !== 32) {
      try { return JSON.parse(encryptedText); } catch { return encryptedText; }
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));
    let decrypted = decipher.update(encryptedData, "hex", "utf8");
    decrypted += decipher.final("utf8");
    try {
      return JSON.parse(decrypted);
    } catch {
      return decrypted;
    }
  } catch (err) {
    try {
      return JSON.parse(encryptedText);
    } catch {
      return encryptedText;
    }
  }
}
