import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { generateAiText, type AiProvider } from "@/lib/ai";
import { AI_CONNECTION_TEST_PROMPT } from "@/lib/aiPrompts";

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const prompt =
      String(body.prompt || "").trim() || AI_CONNECTION_TEST_PROMPT;

    const result = await generateAiText({
      prompt,
      providerOverride: body.provider as AiProvider | undefined,
      modelOverride: body.model ? String(body.model).trim() : undefined,
      apiKeyOverride: body.apiKey ? String(body.apiKey).trim() : undefined,
    });

    await prisma.aiSettings
      .update({
        where: { id: "global-ai-settings" },
        data: {
          lastTestedAt: new Date(),
          lastTestStatus: "ok",
          lastError: null,
        },
      })
      .catch(() => {});

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "AI connection test failed";
    await prisma.aiSettings
      .update({
        where: { id: "global-ai-settings" },
        data: {
          lastTestedAt: new Date(),
          lastTestStatus: "error",
          lastError: msg,
        },
      })
      .catch(() => {});

    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
