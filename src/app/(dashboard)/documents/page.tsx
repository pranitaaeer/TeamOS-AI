
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  File,
  FileImage,
  FileSpreadsheet,
  Upload,
  Search,
  Download,
  Trash2,
  FolderOpen,
  Loader2,
} from "lucide-react";

type Workspace = {
  _id: string;
  name: string;
};

type DocumentItem = {
  _id: string;
  name: string;
  fileSize: number;
  fileType: string;
  createdAt: string;
};

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getFileType(type: string) {
  if (type.includes("image")) return "image";
  if (type.includes("spreadsheet") || type.includes("excel")) return "sheet";
  if (type.includes("pdf")) return "pdf";
  return "doc";
}

async function uploadDocument(file: File, workspaceId: string) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("workspaceId", workspaceId);

  const response = await fetch("/api/documents/upload", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Upload failed");
  }

  return result.document ?? result.data?.document ?? result.data ?? result;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceId, setWorkspaceId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = useCallback(async (id: string) => {
    const response = await fetch(
      `/api/documents?workspaceId=${id}`,
      { cache: "no-store" }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch documents");
    }

    setDocuments(result.data?.documents ?? result.documents ?? []);
  }, []);

  useEffect(() => {
    async function initialize() {
      try {
        const response = await fetch("/api/workspaces", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch workspaces");
        }

        const items: Workspace[] =
          result.workspaces ?? result.data?.workspaces ?? [];

        setWorkspaces(items);

        if (items.length > 0) {
          setWorkspaceId(items[0]._id);
          await fetchDocuments(items[0]._id);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [fetchDocuments]);

  async function handleWorkspaceChange(id: string) {
    setWorkspaceId(id);
    setLoading(true);
    setError("");

    try {
      await fetchDocuments(id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch documents"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(files: FileList | null) {
    if (!files || !workspaceId) return;

    setUploading(true);
    setError("");

    try {
      for (const file of Array.from(files)) {
        await uploadDocument(file, workspaceId);
      }

      await fetchDocuments(workspaceId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "File upload failed"
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  async function handleDelete(documentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    setDeletingId(documentId);
    setError("");

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      setDocuments((prev) =>
        prev.filter((doc) => doc._id !== documentId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete document"
      );
    } finally {
      setDeletingId(null);
    }
  }

  function handleDownload(documentId: string) {
    window.open(`/api/documents/${documentId}/download`, "_blank");
  }

  const filtered = useMemo(
    () =>
      documents.filter((doc) =>
        doc.name.toLowerCase().includes(search.toLowerCase())
      ),
    [documents, search]
  );

  const pdfCount = documents.filter(
    (doc) => getFileType(doc.fileType) === "pdf"
  ).length;

  const imageCount = documents.filter(
    (doc) => getFileType(doc.fileType) === "image"
  ).length;

  const Icon = ({ type }: { type: string }) => {
    if (type === "image") return <FileImage size={20} />;
    if (type === "sheet") return <FileSpreadsheet size={20} />;
    if (type === "pdf") return <FileText size={20} />;
    return <File size={20} />;
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-zinc-500">
            Workspace / Documents
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">
            Documents
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Store and organize your team files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={workspaceId}
            onChange={(e) => handleWorkspaceChange(e.target.value)}
            disabled={workspaces.length === 0}
            className="rounded-xl border border-white/10 bg-[#11121a] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
          >
            {workspaces.length === 0 && (
              <option value="">No workspaces</option>
            )}

            {workspaces.map((workspace) => (
              <option key={workspace._id} value={workspace._id}>
                {workspace.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => inputRef.current?.click()}
            disabled={!workspaceId || uploading}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Upload size={17} />
            )}
            {uploading ? "Uploading..." : "Upload files"}
          </button>

          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.doc,.docx,.xls,.xlsx"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <p className="text-sm text-zinc-400">Total files</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {documents.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <p className="text-sm text-zinc-400">PDF documents</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {pdfCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <p className="text-sm text-zinc-400">Images</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {imageCount}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">All documents</h2>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="divide-y divide-white/[0.05]">
          {loading ? (
            <div className="flex justify-center p-12">
              <Loader2
                className="animate-spin text-violet-400"
                size={25}
              />
            </div>
          ) : filtered.length > 0 ? (
            filtered.map((doc) => {
              const type = getFileType(doc.fileType);

              return (
                <div
                  key={doc._id}
                  className="flex items-center justify-between gap-3 p-4 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                      <Icon type={type} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {doc.name}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {formatSize(doc.fileSize)} ·{" "}
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => handleDownload(doc._id)}
                      className="rounded-lg p-2 text-zinc-500 hover:bg-violet-500/10 hover:text-violet-400"
                      title="Download file"
                    >
                      <Download size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(doc._id)}
                      disabled={deletingId === doc._id}
                      className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                      title="Delete file"
                    >
                      {deletingId === doc._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center">
              <FolderOpen
                className="mx-auto mb-3 text-zinc-600"
                size={30}
              />
              <p className="text-sm text-zinc-500">
                No documents found.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
