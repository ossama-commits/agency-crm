import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateAiText } from "@/lib/ai";

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { prompt, systemPrompt, temperature, maxTokens, jsonMode } = body;

    if (!String(prompt || "").trim()) {
      return NextResponse.json({ success: false, error: "Prompt is required" }, { status: 400 });
    }

    const result = await generateAiText({
      prompt: String(prompt),
      systemPrompt: typeof systemPrompt === "string" ? systemPrompt : undefined,
      temperature: typeof temperature === "number" ? temperature : undefined,
      maxTokens: typeof maxTokens === "number" ? maxTokens : undefined,
      jsonMode: Boolean(jsonMode),
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "AI generation failed" },
      { status: 400 }
    );
  }
}
