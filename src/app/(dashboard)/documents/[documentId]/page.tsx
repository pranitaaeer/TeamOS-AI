
"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  FileText,
  Download,
  Star,
  MessageSquare,
  Clock3,
  User,
  FolderKanban,
  Paperclip,
} from "lucide-react";

type DocumentItem = {
  _id: string;
  name: string;
  description?: string;
  fileUrl?: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  project?: string | null;
  isStarred: boolean;
  createdAt: string;
  updatedAt: string;
};

function formatFileSize(bytes: number) {
  if (!bytes) return "0 Bytes";

  const sizes = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${sizes[index]}`;
}

function formatDate(date: string) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function DocumentPreviewPage() {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();

  const [documentData, setDocumentData] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStar, setUpdatingStar] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState("preview");

  const fetchDocument = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/documents/${params.documentId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch document");
      }

      const result = data.data ?? data.document ?? data;
      setDocumentData(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch document"
      );
    } finally {
      setLoading(false);
    }
  }, [params.documentId]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const toggleStar = async () => {
    if (!documentData || updatingStar) return;

    const nextStarred = !documentData.isStarred;

    try {
      setUpdatingStar(true);

      const response = await fetch(`/api/documents/${params.documentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isStarred: nextStarred,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update document");
      }

      const result = data.data ?? data.document ?? data;

      setDocumentData((prev) =>
        prev
          ? {
              ...prev,
              isStarred: result.isStarred ?? nextStarred,
            }
          : prev
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update document"
      );
    } finally {
      setUpdatingStar(false);
    }
  };

  const downloadDocument = async () => {
    if (!documentData) return;

    try {
      setDownloading(true);

      const response = await fetch(
        `/api/documents/${params.documentId}/download`
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "Download failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const anchor = window.document.createElement("a");
      anchor.href = url;
      anchor.download = documentData.name;

      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Download failed"
      );
    } finally {
      setDownloading(false);
    }
  };

  const getFileType = (fileType: string) => {
    if (fileType.includes("pdf")) return "PDF Document";
    if (fileType.includes("image")) return "Image";
    if (fileType.includes("word")) return "Word Document";

    if (
      fileType.includes("spreadsheet") ||
      fileType.includes("excel")
    ) {
      return "Spreadsheet";
    }

    if (fileType.includes("text")) return "Text Document";

    return "Document";
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !documentData) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <FileText size={40} className="text-zinc-600" />

        <p className="text-sm text-red-400">
          {error || "Document not found"}
        </p>

        <button
          onClick={() => router.push("/documents")}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500"
        >
          Back to documents
        </button>
      </div>
    );
  }

  const fileInformation = [
    {
      label: "File type",
      value: getFileType(documentData.fileType),
      icon: FileText,
    },
    {
      label: "File size",
      value: formatFileSize(documentData.fileSize),
      icon: Paperclip,
    },
    {
      label: "Last updated",
      value: formatDate(documentData.updatedAt),
      icon: Clock3,
    },
    {
      label: "Uploaded by",
      value: documentData.uploadedBy,
      icon: User,
    },
    {
      label: "Project",
      value: documentData.project || "No project assigned",
      icon: FolderKanban,
    },
  ];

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

            <div className="min-w-0">
              <h1 className="break-all text-xl font-semibold text-white sm:text-2xl">
                {documentData.name}
              </h1>

              <p className="mt-1 text-xs text-zinc-500">
                Document ID: {documentData._id}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleStar}
            disabled={updatingStar}
            className={`rounded-xl border border-white/10 p-2.5 transition hover:bg-white/5 disabled:opacity-50 ${
              documentData.isStarred
                ? "text-amber-400"
                : "text-zinc-400"
            }`}
            aria-label="Star document"
          >
            <Star
              size={17}
              fill={documentData.isStarred ? "currentColor" : "none"}
            />
          </button>

          <button
            onClick={downloadDocument}
            disabled={downloading}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
          >
            <Download size={16} />
            {downloading ? "Downloading..." : "Download"}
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
            <div className="flex min-h-[500px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] p-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <FileText size={38} />
              </div>

              <h2 className="mt-5 max-w-full break-all text-lg font-semibold text-white">
                {documentData.name}
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                {getFileType(documentData.fileType)} ·{" "}
                {formatFileSize(documentData.fileSize)}
              </p>

              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500">
                Download the original file to view its complete contents.
              </p>

              <button
                onClick={downloadDocument}
                disabled={downloading}
                className="mt-6 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
              >
                <Download size={16} />
                {downloading ? "Downloading..." : "Download file"}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
              <h2 className="mb-4 font-semibold text-white">
                Document Description
              </h2>

              <p className="text-sm leading-7 text-zinc-400">
                {documentData.description || "No description available."}
              </p>

              <div className="mt-6 border-t border-white/[0.07] pt-5">
                <p className="text-xs text-zinc-500">File format</p>
                <p className="mt-1 text-sm text-white">
                  {getFileType(documentData.fileType)}
                </p>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <h2 className="mb-5 font-semibold text-white">
              File Information
            </h2>

            <div className="space-y-5">
              {fileInformation.map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <item.icon
                    size={16}
                    className="mt-0.5 shrink-0 text-zinc-500"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500">
                      {item.label}
                    </p>

                    <p className="mt-1 break-all text-sm text-zinc-200">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-white">Comments</h2>
              <MessageSquare size={16} className="text-zinc-500" />
            </div>

            <p className="text-sm leading-6 text-zinc-500">
              Document comments are not connected yet. A comments API is
              needed to enable team discussions on this document.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
