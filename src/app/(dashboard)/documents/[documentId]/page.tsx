
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Download,
  Share2,
  Star,
  MoreHorizontal,
  MessageSquare,
  Clock3,
  User,
  FolderKanban,
  Search,
  Send,
  Paperclip,
} from "lucide-react";

const documentData = {
  name: "Product Requirements Document.pdf",
  type: "PDF Document",
  size: "2.4 MB",
  updated: "December 28, 2026",
  owner: "Alex Morgan",
  project: "Website Redesign",
  description:
    "Product requirements, goals, user stories and functional specifications for the upcoming product release.",
};

const initialComments = [
  {
    id: 1,
    name: "Sarah Chen",
    initials: "SC",
    message: "The user flow section looks good. We should add the mobile experience as well.",
    time: "2 hours ago",
  },
  {
    id: 2,
    name: "James Wilson",
    initials: "JW",
    message: "I will review the technical requirements before implementation.",
    time: "Yesterday",
  },
];

export default function DocumentPreviewPage() {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();

  const [comments, setComments] = useState(initialComments);
  const [comment, setComment] = useState("");
  const [activeTab, setActiveTab] = useState("preview");
  const [starred, setStarred] = useState(false);

  const addComment = () => {
    if (!comment.trim()) return;

    setComments((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: "You",
        initials: "YO",
        message: comment.trim(),
        time: "Just now",
      },
    ]);

    setComment("");
  };

  const downloadNotes = () => {
    const content = `${documentData.name}\n\n${documentData.description}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "document-notes.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <button
            onClick={() => router.push("/documents")}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to documents
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <FileText size={22} />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white sm:text-2xl">
                {documentData.name}
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Document ID: {params.documentId}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setStarred(!starred)}
            className={`rounded-xl border border-white/10 p-2.5 ${
              starred ? "text-amber-400" : "text-zinc-400"
            }`}
            aria-label="Star document"
          >
            <Star size={17} fill={starred ? "currentColor" : "none"} />
          </button>

          <button
            onClick={downloadNotes}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
          >
            <Download size={16} />
            Download notes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-1 border-b border-white/[0.07]">
            <button
              onClick={() => setActiveTab("preview")}
              className={`border-b-2 px-4 py-3 text-sm ${
                activeTab === "preview"
                  ? "border-violet-500 text-violet-400"
                  : "border-transparent text-zinc-500 hover:text-white"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab("details")}
              className={`border-b-2 px-4 py-3 text-sm ${
                activeTab === "details"
                  ? "border-violet-500 text-violet-400"
                  : "border-transparent text-zinc-500 hover:text-white"
              }`}
            >
              Details
            </button>
          </div>

          {activeTab === "preview" ? (
            <div className="flex min-h-[650px] items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] p-4 sm:p-8">
              <div className="w-full max-w-2xl rounded-lg bg-[#f4f4f5] p-7 text-zinc-900 shadow-2xl sm:p-12">
                <div className="mb-8 border-b border-zinc-300 pb-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-violet-700">
                    TeamOS AI · Product
                  </p>
                  <h2 className="mt-5 text-2xl font-bold">
                    Product Requirements Document
                  </h2>
                  <p className="mt-2 text-sm text-zinc-500">
                    Version 1.0 · December 2026
                  </p>
                </div>

                <h3 className="mb-3 text-lg font-bold">1. Overview</h3>
                <p className="mb-7 text-sm leading-7 text-zinc-600">
                  This document defines the product goals, user requirements
                  and functional specifications for the upcoming release.
                  It provides a shared reference for design, engineering and
                  product teams.
                </p>

                <h3 className="mb-3 text-lg font-bold">2. Product Goals</h3>
                <ul className="mb-7 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-600">
                  <li>Improve the overall user experience.</li>
                  <li>Simplify navigation and project workflows.</li>
                  <li>Improve collaboration across teams.</li>
                  <li>Make project progress easier to understand.</li>
                </ul>

                <h3 className="mb-3 text-lg font-bold">3. Requirements</h3>
                <p className="text-sm leading-7 text-zinc-600">
                  The application should provide a consistent dashboard,
                  project management tools, task tracking, team collaboration
                  and document management capabilities.
                </p>

                <div className="mt-14 border-t border-zinc-300 pt-4 text-xs text-zinc-400">
                  Sample document preview · Page 1 of 1
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
              <h2 className="mb-4 font-semibold text-white">
                Document Description
              </h2>
              <p className="text-sm leading-7 text-zinc-400">
                {documentData.description}
              </p>
              <div className="mt-6 border-t border-white/[0.07] pt-5">
                <p className="text-xs text-zinc-500">File format</p>
                <p className="mt-1 text-sm text-white">PDF</p>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <h2 className="mb-5 font-semibold text-white">File Information</h2>

            <div className="space-y-5">
              {[
                { label: "File type", value: documentData.type, icon: FileText },
                { label: "File size", value: documentData.size, icon: Paperclip },
                { label: "Last updated", value: documentData.updated, icon: Clock3 },
                { label: "Owner", value: documentData.owner, icon: User },
                { label: "Project", value: documentData.project, icon: FolderKanban },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <item.icon size={16} className="mt-0.5 text-zinc-500" />
                  <div>
                    <p className="text-xs text-zinc-500">{item.label}</p>
                    <p className="mt-1 text-sm text-zinc-200">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-white">Comments</h2>
              <span className="text-xs text-zinc-500">{comments.length}</span>
            </div>

            <div className="space-y-4">
              {comments.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-xs font-medium text-violet-300">
                    {item.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-medium text-white">
                        {item.name}
                      </p>
                      <span className="text-[10px] text-zinc-600">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-6 text-zinc-400">
                      {item.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-white/[0.07] pt-4">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full resize-none rounded-xl border border-white/10 bg-[#171720] p-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
              />
              <button
                onClick={addComment}
                disabled={!comment.trim()}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={14} />
                Add comment
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
