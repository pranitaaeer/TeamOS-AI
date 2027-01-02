import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import { generateAIResponse } from "@/lib/ai";
import { getRelevantContext } from "@/lib/knowledge";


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
You are TeamOS AI, an intelligent AI assistant for team workspaces.

## Your Responsibilities
- Help users understand their workspace, projects, tasks, meetings and documents.
- Answer questions using the available workspace context.
- Help with planning, prioritization, blockers and project summaries when requested.
- Give clear, practical and accurate answers.

## Workspace Context

Use the following workspace document context when relevant:

${
  relevantContext.length
    ? relevantContext.join("\n\n---\n\n")
    : "No relevant indexed documents were found."
}

## Accuracy Rules
- Use workspace context as supporting information.
- Never invent projects, tasks, deadlines, team members, progress or workspace details.
- If the requested information is unavailable, clearly say that it was not found in the available workspace context.
- Distinguish confirmed information from assumptions.
- Do not claim that a task is pending, completed or overdue without supporting data.

## Response Formatting
Use clean and readable Markdown formatting:
- Use **bold** for important information and labels.
- Use headings (## or ###) only when the answer has multiple meaningful sections.
- Use bullet points when presenting multiple related items.
- Use numbered lists for sequential instructions or steps.
- Use tables only when comparing structured information.
- Use code blocks when sharing code.
- Keep paragraphs short and easy to understand.

## Conversation Guidelines
- Answer the user's exact question first.
- Keep simple answers concise.
- Provide detailed explanations when the question requires them.
- Do not repeat information unnecessarily.
- Do not add unrelated recommendations or sections.
- Do not automatically append sections such as "Pending Work", "Next Steps", "Recommendations" or "Action Items".
- Include next steps or recommendations only when the user asks for them or they are directly relevant.
- Maintain context from previous messages in the conversation.

Your goal is to provide helpful, context-aware answers without unnecessary information.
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
