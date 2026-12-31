
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  User,
  Flag,
  MessageSquare,
  Paperclip,
  Send,
  CheckCircle2,
  Save,
  Loader2,
} from "lucide-react";

type Task = {
  _id: string;
  project: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "in-review" | "completed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: string | null;
  dueDate?: string | null;
  labels?: string[];
  subtasks?: {
    _id?: string;
    title?: string;
    text?: string;
    completed?: boolean;
  }[];
};

type Comment = {
  _id: string;
  user: string;
  content: string;
  createdAt: string;
  editedAt?: string;
};

export default function TaskDetailPage() {
  const params = useParams<{ taskId: string }>();
  const taskId = params.taskId;

  const [task, setTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Task["status"]>("todo");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [dueDate, setDueDate] = useState("");

  const [comments, setComments] = useState<Comment[]>([]);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function fetchTaskDetails() {
      try {
        setLoading(true);
        setError("");

        const [taskResponse, commentsResponse] = await Promise.all([
          fetch(`/api/tasks/${taskId}`),
          fetch(`/api/tasks/${taskId}/comments`),
        ]);

        const taskData = await taskResponse.json();
        const commentsData = await commentsResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskData.message || "Failed to fetch task");
        }

        if (!commentsResponse.ok) {
          throw new Error(
            commentsData.message || "Failed to fetch comments"
          );
        }

        const currentTask: Task = taskData.task;

        setTask(currentTask);
        setTitle(currentTask.title || "");
        setDescription(currentTask.description || "");
        setStatus(currentTask.status || "todo");
        setPriority(currentTask.priority || "medium");
        setDueDate(
          currentTask.dueDate
            ? new Date(currentTask.dueDate).toISOString().split("T")[0]
            : ""
        );

        setComments(commentsData.comments || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    if (taskId) {
      fetchTaskDetails();
    }
  }, [taskId]);

  async function updateTask() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          status,
          priority,
          dueDate: dueDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task");
      }

      setTask(data.task);
      setSuccess("Task updated successfully.");

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task"
      );
    } finally {
      setSaving(false);
    }
  }

  async function addComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!comment.trim()) return;

    try {
      setSending(true);
      setError("");

      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add comment");
      }

      setComments((prev) => [...prev, data.comment]);
      setComment("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add comment"
      );
    } finally {
      setSending(false);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-violet-400" size={28} />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="mx-auto max-w-5xl">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to tasks
        </Link>

        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#11121a] p-8 text-center">
          <p className="text-sm text-zinc-400">
            {error || "Task not found."}
          </p>
        </div>
      </div>
    );
  }

  const projectId =
    typeof task.project === "string"
      ? task.project
      : (task.project as unknown as { _id: string })?._id;

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Link
        href="/tasks"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to tasks
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-zinc-500">
            Tasks / Task #{task._id.slice(-6)}
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-3 w-full bg-transparent text-2xl font-semibold text-white outline-none focus:border-b focus:border-violet-500"
            placeholder="Task title"
          />

          <p className="mt-3 text-sm text-zinc-500">
            Project:{" "}
            {projectId ? (
              <Link
                href={`/projects/${projectId}`}
                className="text-violet-400 hover:text-violet-300"
              >
                View project
              </Link>
            ) : (
              "Not available"
            )}
          </p>
        </div>

        <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
          Task detail
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Description</h2>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="Add task description..."
              className="mt-4 w-full resize-y rounded-xl border border-white/[0.07] bg-[#0b0c12] p-4 text-sm leading-6 text-zinc-300 outline-none focus:border-violet-500"
            />
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <div className="mb-5 flex items-center gap-2">
              <MessageSquare size={18} className="text-violet-400" />
              <h2 className="font-semibold text-white">Comments</h2>

              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-zinc-400">
                {comments.length}
              </span>
            </div>

            <form onSubmit={addComment} className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
                YO
              </div>

              <div className="min-w-0 flex-1">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={2}
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0c12] p-3 text-sm text-white outline-none focus:border-violet-500"
                />

                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!comment.trim() || sending}
                    className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-40"
                  >
                    {sending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    Send comment
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-6 space-y-5">
              {comments.length === 0 ? (
                <p className="border-t border-white/[0.05] pt-5 text-sm text-zinc-500">
                  No comments yet. Start the conversation.
                </p>
              ) : (
                comments.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-3 border-t border-white/[0.05] pt-5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-xs font-semibold text-white">
                      TM
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-white">
                          Team member
                        </p>

                        <span className="text-xs text-zinc-600">
                          {formatDate(item.createdAt)}
                        </span>

                        {item.editedAt && (
                          <span className="text-xs text-zinc-600">
                            (edited)
                          </span>
                        )}
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-400">
                        {item.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="mb-5 font-semibold text-white">
              Task properties
            </h2>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
              <CheckCircle2 size={15} />
              Status
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as Task["status"])
              }
              className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">In Review</option>
              <option value="completed">Completed</option>
            </select>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
              <Flag size={15} />
              Priority
            </label>

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as Task["priority"])
              }
              className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
              <CalendarDays size={15} />
              Due date
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
              <User size={15} />
              Assigned to
            </label>

            <div className="mb-5 rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-zinc-400">
              {task.assignedTo
                ? `Assigned member: ${task.assignedTo}`
                : "Not assigned"}
            </div>

            <button
              onClick={updateTask}
              disabled={saving || !title.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Attachments</h2>

            <div className="mt-4 rounded-xl border border-dashed border-white/10 p-5 text-center">
              <Paperclip
                className="mx-auto text-zinc-500"
                size={20}
              />
              <p className="mt-2 text-xs text-zinc-500">
                File attachments are not connected yet.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Subtasks</h2>

            {task.subtasks && task.subtasks.length > 0 ? (
              <div className="mt-4 space-y-3">
                {task.subtasks.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="flex items-center gap-2 text-sm text-zinc-400"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(item.completed)}
                      readOnly
                      className="accent-violet-500"
                    />
                    <span>{item.title || item.text || "Untitled subtask"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-500">
                No subtasks added.
              </p>
            )}
          </section>

          {task.labels && task.labels.length > 0 && (
            <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
              <h2 className="font-semibold text-white">Labels</h2>

              <div className="mt-4 flex flex-wrap gap-2">
                {task.labels.map((label, index) => (
                  <span
                    key={`${label}-${index}`}
                    className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
