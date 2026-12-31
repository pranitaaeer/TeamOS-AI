import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import { generateAIResponse } from "@/lib/ai";
import { getRelevantContext } from "@/lib/knowledge";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId, messages } = body;

    if (!workspaceId || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { message: "Workspace and messages are required" },
        { status: 400 },
      );
    }

    const validMessages = messages
      .filter(
        (message: any) =>
          ["user", "assistant"].includes(message.role) &&
          typeof message.content === "string",
      )
      .slice(-12)
      .map((message: any) => ({
        role: message.role as "user" | "assistant",
        content: message.content.slice(0, 8000),
      }));

    if (!validMessages.length) {
      return NextResponse.json(
        { message: "No valid messages provided" },
        { status: 400 },
      );
    }

    await connectDB();

    const membership = await WorkspaceMember.findOne({
      workspace: workspaceId,
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "Workspace access denied" },
        { status: 403 },
      );
    }

    const latestQuestion = validMessages[validMessages.length - 1].content;

    const relevantContext = await getRelevantContext(
      workspaceId,
      latestQuestion,
    );

    const systemPrompt = `
You are TeamOS AI, an intelligent team workspace assistant.

Use the following workspace document context when relevant:

${
  relevantContext.length
    ? relevantContext.join("\n\n---\n\n")
    : "No relevant indexed documents were found."
}

Only use document context as supporting information.
If the answer is not present in the context, clearly say so.
Do not invent workspace information.
Help with planning, tasks, blockers and project summaries.
`;
    const result = await generateAIResponse(validMessages, systemPrompt);

    return NextResponse.json({
      message: result.content,
      provider: result.provider,
    });
  } catch (error) {
    console.error("AI assistant error:", error);

    return NextResponse.json(
      { message: "AI assistant is temporarily unavailable" },
      { status: 500 },
    );
  }
}
