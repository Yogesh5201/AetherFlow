import { NextResponse } from "next/server";
import { isBlockedHost } from "@/lib/handlers/http.js";

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Please enter a valid URL to inspect." }, { status: 400 });
    }

    let parsed;
    try {
      parsed = new URL(url);
    } catch (err) {
      return NextResponse.json({
        safe: false,
        reason: "INVALID_URL",
        message: `Malformatted URL structure: ${err.message}`,
      });
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return NextResponse.json({
        safe: false,
        reason: "UNSUPPORTED_PROTOCOL",
        message: `Protocol "${parsed.protocol}" is blocked. Only http:// and https:// are permitted.`,
      });
    }

    if (isBlockedHost(parsed.hostname)) {
      return NextResponse.json({
        safe: false,
        reason: "SSRF_BLOCKED",
        hostname: parsed.hostname,
        message: `Security Egress Blocked: Destination resolves to protected/loopback address (${parsed.hostname}).`,
      });
    }

    return NextResponse.json({
      safe: true,
      hostname: parsed.hostname,
      protocol: parsed.protocol,
      message: `Egress Verified: Target (${parsed.hostname}) is a valid public endpoint and permitted for execution.`,
    });
  } catch (error) {
    return NextResponse.json({ error: "SSRF inspection failed" }, { status: 500 });
  }
}
