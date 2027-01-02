
"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
  Check,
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

// Convert API values into readable Markdown.
function formatInsights(value: unknown): string {
  if (value === null || value === undefined) {
    return "No additional AI analysis available.";
  }

  if (typeof value === "string") return value;

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "None";

    return value
      .map((item) => `- ${formatInsights(item).replace(/\n/g, "\n  ")}`)
      .join("\n");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => {
        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (char) => char.toUpperCase());

        if (item === null || item === undefined) {
          return `- **${label}:** Not available`;
        }

        if (typeof item === "object") {
          return `- **${label}:**\n${formatInsights(item)
            .split("\n")
            .map((line) => `  ${line}`)
            .join("\n")}`;
        }

        return `- **${label}:** ${String(item)}`;
      })
      .join("\n");
  }

  return String(value);
}

// Reusable Markdown renderer.
function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="assistant-markdown min-w-0 break-words text-sm leading-7">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-5 text-xl font-bold tracking-tight text-white first:mt-0">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-3 mt-5 text-lg font-semibold text-white first:mt-0">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-semibold text-white">
              {children}
            </h3>
          ),

          h4: ({ children }) => (
            <h4 className="mb-2 mt-3 text-sm font-semibold text-white">
              {children}
            </h4>
          ),

          p: ({ children }) => (
            <p className="mb-3 last:mb-0 text-zinc-300">
              {children}
            </p>
          ),

          strong: ({ children }) => (
            <strong className="font-semibold text-white">
              {children}
            </strong>
          ),

          em: ({ children }) => (
            <em className="italic text-zinc-200">
              {children}
            </em>
          ),

          ul: ({ children }) => (
            <ul className="mb-4 ml-5 list-disc space-y-1.5 text-zinc-300 marker:text-violet-400">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-4 ml-5 list-decimal space-y-1.5 text-zinc-300 marker:font-medium marker:text-violet-400">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="pl-1">{children}</li>
          ),

          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-2 border-violet-500 bg-violet-500/[0.06] py-2 pl-4 pr-3 text-zinc-400">
              {children}
            </blockquote>
          ),

          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-400 underline decoration-violet-400/40 underline-offset-4 hover:text-violet-300"
            >
              {children}
            </a>
          ),

          hr: () => (
            <hr className="my-5 border-white/10" />
          ),

          table: ({ children }) => (
            <div className="my-4 w-full overflow-x-auto rounded-lg border border-white/10">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-white/[0.06] text-white">
              {children}
            </thead>
          ),

          th: ({ children }) => (
            <th className="border-b border-white/10 px-4 py-3 font-semibold">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="border-b border-white/[0.06] px-4 py-3 text-zinc-300">
              {children}
            </td>
          ),

          tr: ({ children }) => (
            <tr className="even:bg-white/[0.02]">
              {children}
            </tr>
          ),

          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-xl border border-white/10 bg-[#090a10] p-4 text-xs leading-6 text-zinc-200">
              {children}
            </pre>
          ),

          code: ({ className, children }) => {
            const isBlock = Boolean(className);

            return isBlock ? (
              <code className="font-mono">{children}</code>
            ) : (
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-violet-300">
                {children}
              </code>
            );
          },

          input: ({ checked, type }) => (
            <input
              type={type}
              checked={checked}
              readOnly
              className="mr-2 accent-violet-500"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [prompt, setPrompt] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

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

        const reportText =
          report && typeof report === "object"
            ? `## Workspace Task Report

- **Total tasks:** ${report.totalTasks ?? 0}
- **Completed tasks:** ${report.completedTasks ?? 0}
- **Overdue tasks:** ${
                Array.isArray(report.overdueTasks)
                  ? report.overdueTasks.length
                  : report.overdueTasks ?? 0
              }
- **Unassigned tasks:** ${
                Array.isArray(report.unassignedTasks)
                  ? report.unassignedTasks.length
                  : report.unassignedTasks ?? 0
              }
- **Urgent tasks:** ${
                Array.isArray(report.urgentTasks)
                  ? report.urgentTasks.length
                  : report.urgentTasks ?? 0
              }
- **Blocked tasks:** ${
                Array.isArray(report.blockedTasks)
                  ? report.blockedTasks.length
                  : report.blockedTasks ?? 0
              }

## AI Analysis

${formatInsights(insights)}`
            : formatInsights(report || insights);

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: "assistant",
            content: reportText,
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
            content:
              typeof data.message === "string"
                ? data.message
                : formatInsights(data.message),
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
    setCopiedId(null);
  }

  async function copyMessage(message: Message) {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);

      window.setTimeout(() => {
        setCopiedId((current) =>
          current === message.id ? null : current
        );
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-150px)] max-w-5xl flex-col">
      {/* Header */}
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
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
        >
          <Plus size={16} />
          New chat
        </button>
      </div>

      {/* AI Status */}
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

      {/* Chat */}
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
                    className="rounded-xl border border-white/[0.07] bg-[#171822] p-4 text-left transition hover:border-violet-500/40 disabled:opacity-40"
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
              {/* Avatar */}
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

              {/* Message */}
              <div
                className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.role === "assistant"
                    ? "bg-[#1a1b25] text-zinc-300"
                    : "bg-violet-600 text-white"
                }`}
              >
                {message.role === "assistant" ? (
                  <>
                    <MarkdownContent content={message.content} />

                    <button
                      onClick={() => copyMessage(message)}
                      className="mt-3 flex items-center gap-1.5 border-t border-white/[0.06] pt-2 text-xs text-zinc-500 transition hover:text-white"
                    >
                      {copiedId === message.id ? (
                        <>
                          <Check size={12} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          Copy
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>
                )}
              </div>
            </div>
          ))}

          {/* Loading */}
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

      {/* Prompt input */}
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
          className="rounded-lg bg-violet-600 p-2.5 text-white transition hover:bg-violet-500 disabled:opacity-40"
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
