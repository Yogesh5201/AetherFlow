import { NextResponse } from "next/server";
import prisma from "@/lib/db.js";
import { getSessionUser } from "@/lib/auth.js";
import { encrypt, decrypt } from "@/lib/crypto.js";
import { INTEGRATION_REGISTRY } from "@/lib/integrations/registry.js";

export const dynamic = "force-dynamic";

function sanitizeCredentials(raw = {}) {
  const cleaned = {};
  for (const [k, v] of Object.entries(raw || {})) {
    cleaned[k] = typeof v === "string" ? v.trim() : v;
  }
  return cleaned;
}

export async function GET() {
  try {
    const user = await getSessionUser();
    const demo = !user ? await prisma.user.findFirst() : null;
    const userId = user?.id || demo?.id;

    // Fetch user integrations from DB
    const dbIntegrations = await prisma.integration.findMany({
      where: userId ? { userId } : {},
    });

    const dbMap = {};
    for (const item of dbIntegrations) {
      dbMap[item.provider.toLowerCase()] = item;
    }

    // Check each integration in the registry
    const catalog = await Promise.all(
      Object.keys(INTEGRATION_REGISTRY).map(async (providerId) => {
        const reg = INTEGRATION_REGISTRY[providerId];
        const dbRecord = dbMap[providerId];

        let decryptedCreds = {};
        if (dbRecord?.credentials) {
          try {
            decryptedCreds = decrypt(dbRecord.credentials) || {};
          } catch (_) {}
        }

        const health = await reg.checkStatus(decryptedCreds);

        return {
          id: reg.id,
          name: reg.name,
          category: reg.category,
          description: reg.description,
          authType: reg.authType,
          configFields: reg.configFields,
          actions: Object.keys(reg.actions).map((actKey) => ({
            id: actKey,
            label: reg.actions[actKey].label,
            description: reg.actions[actKey].description,
            inputs: reg.actions[actKey].inputs,
          })),
          isConnected: health.connected,
          status: health.connected ? "CONNECTED" : dbRecord ? "ERROR" : "NOT_CONFIGURED",
          statusMessage: health.message,
          lastSyncAt: dbRecord?.lastSyncAt || null,
        };
      })
    );

    return NextResponse.json({ integrations: catalog });
  } catch (error) {
    console.error("List Integrations Error:", error);
    return NextResponse.json({ error: "Failed to fetch integrations" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    const demo = !user ? await prisma.user.findFirst() : null;
    const userId = user?.id || demo?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { provider, name, credentials = {}, action = "SAVE" } = await request.json();

    if (!provider) {
      return NextResponse.json({ error: "Missing required 'provider' parameter." }, { status: 400 });
    }

    const normalizedProvider = provider.toLowerCase();
    const reg = INTEGRATION_REGISTRY[normalizedProvider];
    if (!reg) {
      return NextResponse.json({ error: `Provider "${provider}" is not recognized in integration registry.` }, { status: 400 });
    }

    const cleanCredentials = sanitizeCredentials(credentials);

    if (action === "TEST") {
      let credsToTest = cleanCredentials;
      if (Object.keys(credsToTest).length === 0) {
        const savedRecord = await prisma.integration.findFirst({
          where: { userId, provider: normalizedProvider },
        });
        if (savedRecord?.credentials) {
          try {
            credsToTest = decrypt(savedRecord.credentials) || {};
          } catch (_) {}
        }
      }
      const health = await reg.checkStatus(credsToTest);
      return NextResponse.json({
        success: health.connected,
        provider: normalizedProvider,
        message: health.message,
        error: !health.connected ? health.message : null,
      });
    }

    if (action === "DISCONNECT") {
      await prisma.integration.deleteMany({
        where: {
          userId,
          provider: normalizedProvider,
        },
      });
      return NextResponse.json({
        success: true,
        message: `${reg.name} disconnected successfully.`,
      });
    }

    // Validate required fields before checking external health
    for (const field of reg.configFields || []) {
      if (field.required && !cleanCredentials[field.key]) {
        return NextResponse.json(
          { error: `${field.label} is required.` },
          { status: 400 }
        );
      }
    }

    // Test credentials before saving
    const health = await reg.checkStatus(cleanCredentials);
    if (!health.connected) {
      return NextResponse.json(
        {
          success: false,
          error: health.message || `Failed to verify ${reg.name} credentials.`,
        },
        { status: 400 }
      );
    }

    // Encrypt credentials before persisting
    const encryptedCreds = encrypt(cleanCredentials);

    // Upsert integration record
    const existing = await prisma.integration.findFirst({
      where: {
        userId,
        provider: normalizedProvider,
      },
    });

    let integration;
    if (existing) {
      integration = await prisma.integration.update({
        where: { id: existing.id },
        data: {
          name: name || reg.name,
          credentials: encryptedCreds,
          status: "CONNECTED",
          lastSyncAt: new Date(),
        },
      });
    } else {
      integration = await prisma.integration.create({
        data: {
          userId,
          provider: normalizedProvider,
          name: name || reg.name,
          credentials: encryptedCreds,
          status: "CONNECTED",
          lastSyncAt: new Date(),
        },
      });
    }

    return NextResponse.json({
      success: true,
      integration: {
        id: integration.id,
        provider: integration.provider,
        status: integration.status,
        message: health.message,
      },
    });
  } catch (error) {
    console.error("Integration Action Error:", error);
    return NextResponse.json({ error: `Integration error: ${error.message}` }, { status: 500 });
  }
}
