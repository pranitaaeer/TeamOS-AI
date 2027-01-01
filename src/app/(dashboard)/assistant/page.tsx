
"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  Send,
  Plus,
  Bot,
  User,
  Copy,
  FileText,
  ListTodo,
  Lightbulb,
  Loader2,
} from "lucide-react";

type Message = {
  id: number;
  role: "assistant" | "user";
  content: string;
};

type Workspace = {
  _id: string;
  name: string;
};

const suggestions = [
  {
    icon: ListTodo,
    title: "Plan my day",
    prompt: "Help me plan my workday based on my workspace tasks.",
  },
  {
    icon: FileText,
    title: "Summarize projects",
    prompt: "Give me a summary of my projects and their progress.",
  },
  {
    icon: Lightbulb,
    title: "Find blockers",
    prompt: "Find the blockers and risks in my workspace.",
  },
];

const initialMessage: Message = {
  id: 1,
  role: "assistant",
  content:
    "Hi! I'm your TeamOS AI assistant. I can help you organize work, plan projects, and think through team priorities. What would you like to work on?",
};

// Convert API values into safe readable text.
function formatInsights(value: unknown): string {
  if (value === null || value === undefined) {
    return "No additional AI analysis available.";
  }

  if (typeof value === "string") return value;

  if (
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "None";

    return value
      .map((item, index) => `${index + 1}. ${formatInsights(item)}`)
      .join("\n");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => {
        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (char) => char.toUpperCase());

        return `${label}: ${formatInsights(item)}`;
      })
      .join("\n");
  }

  return String(value);
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [prompt, setPrompt] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);

  useEffect(() => {
    async function fetchWorkspace() {
      try {
        const response = await fetch("/api/workspaces");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch workspace");
        }

        const workspaces: Workspace[] =
          data.workspaces || data.data?.workspaces || [];

        if (workspaces.length > 0) {
          setWorkspaceId(workspaces[0]._id);
        }
      } catch (error) {
        console.error("Workspace fetch error:", error);
      } finally {
        setWorkspaceLoading(false);
      }
    }

    fetchWorkspace();
  }, []);

  async function sendMessage(value = prompt) {
    const trimmed = value.trim();

    if (!trimmed || loading || !workspaceId) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmed,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setPrompt("");
    setLoading(true);

    try {
      let response: Response;
      let data: any;

      // Workspace insights
      if (trimmed.toLowerCase().includes("blocker")) {
        response = await fetch("/api/assistant/insights", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ workspaceId }),
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to generate workspace insights"
          );
        }

        const report = data.report;
        const insights = data.insights;

        const reportText = report
          ? `Workspace Task Report:

Total tasks: ${report.totalTasks ?? 0}
Completed tasks: ${report.completedTasks ?? 0}
Overdue tasks: ${
              Array.isArray(report.overdueTasks)
                ? report.overdueTasks.length
                : report.overdueTasks ?? 0
            }
Unassigned tasks: ${
              Array.isArray(report.unassignedTasks)
                ? report.unassignedTasks.length
                : report.unassignedTasks ?? 0
            }
Urgent tasks: ${
              Array.isArray(report.urgentTasks)
                ? report.urgentTasks.length
                : report.urgentTasks ?? 0
            }
Blocked tasks: ${
              Array.isArray(report.blockedTasks)
                ? report.blockedTasks.length
                : report.blockedTasks ?? 0
            }

AI Analysis:

${formatInsights(insights)}`
          : formatInsights(insights);

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: "assistant",
            content: formatInsights(reportText),
          },
        ]);
      } else {
        // Normal AI chat
        response = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            workspaceId,
            messages: updatedMessages.map((message) => ({
              role: message.role,
              content: message.content,
            })),
          }),
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "AI response failed");
        }

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: "assistant",
            content: formatInsights(data.message),
          },
        ]);
      }
    } catch (error) {
      console.error("Assistant error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    if (loading) return;

    setMessages([
      {
        ...initialMessage,
        id: Date.now(),
      },
    ]);

    setPrompt("");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-150px)] max-w-5xl flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">
            Workspace / AI Assistant
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-white">
            AI Assistant
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Your intelligent workspace companion.
          </p>
        </div>

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-40"
        >
          <Plus size={16} />
          New chat
        </button>
      </div>

      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
        <div className="rounded-xl bg-violet-500/15 p-2.5 text-violet-300">
          <Sparkles size={21} />
        </div>

        <div>
          <p className="text-sm font-medium text-white">
            TeamOS Intelligence
          </p>

          <p className="mt-1 text-xs text-zinc-400">
            Workspace-aware AI · Powered by Gemini / Groq
          </p>
        </div>

        <span className="ml-auto rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
          AI Connected
        </span>
      </div>

      <div className="flex-1 space-y-5 rounded-2xl border border-white/[0.07] bg-[#11121a] p-4 sm:p-6">
        {messages.length === 1 && (
          <div className="py-5 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
              <Sparkles size={28} />
            </div>

            <h2 className="text-xl font-semibold text-white">
              How can I help today?
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Choose a suggestion or ask your own question.
            </p>

            <div className="mx-auto mt-6 grid max-w-2xl gap-3 sm:grid-cols-3">
              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    disabled={
                      loading || workspaceLoading || !workspaceId
                    }
                    className="rounded-xl border border-white/[0.07] bg-[#171822] p-4 text-left hover:border-violet-500/40 disabled:opacity-40"
                  >
                    <Icon
                      size={19}
                      className="mb-3 text-violet-400"
                    />

                    <p className="text-sm font-medium text-white">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {item.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-5">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  message.role === "assistant"
                    ? "bg-violet-500/15 text-violet-300"
                    : "bg-zinc-700 text-white"
                }`}
              >
                {message.role === "assistant" ? (
                  <Bot size={18} />
                ) : (
                  <User size={18} />
                )}
              </div>

              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                  message.role === "assistant"
                    ? "bg-[#1a1b25] text-zinc-300"
                    : "bg-violet-600 text-white"
                }`}
              >
                {formatInsights(message.content)}

                {message.role === "assistant" && (
                  <button
                    onClick={() =>
                      navigator.clipboard?.writeText(
                        formatInsights(message.content)
                      )
                    }
                    className="mt-2 flex items-center gap-1 text-xs text-zinc-500 hover:text-white"
                  >
                    <Copy size={12} />
                    Copy
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <Bot size={18} />
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-[#1a1b25] px-4 py-3 text-sm text-zinc-400">
                <Loader2 size={15} className="animate-spin" />
                Thinking...
              </div>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#11121a] p-2"
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            workspaceLoading
              ? "Loading workspace..."
              : workspaceId
                ? "Ask TeamOS anything..."
                : "No workspace available"
          }
          disabled={loading || workspaceLoading || !workspaceId}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-600 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!prompt.trim() || loading || !workspaceId}
          className="rounded-lg bg-violet-600 p-2.5 text-white hover:bg-violet-500 disabled:opacity-40"
        >
          <Send size={17} />
        </button>
      </form>

      <p className="mt-2 text-center text-xs text-zinc-600">
        AI-generated responses may need verification.
      </p>
    </div>
  );
}
