
"use client";

import { useMemo, useRef, useState } from "react";
import {
  FileText, File, FileImage, FileSpreadsheet, Upload,
  Search, Download, Trash2, FolderOpen
} from "lucide-react";

type DocumentItem = {
  id: number;
  name: string;
  size: string;
  type: string;
  date: string;
};

const initialDocuments: DocumentItem[] = [
  { id: 1, name: "Product Requirements.pdf", size: "2.4 MB", type: "pdf", date: "Dec 28, 2026" },
  { id: 2, name: "Q1 Project Roadmap.docx", size: "840 KB", type: "doc", date: "Dec 26, 2026" },
  { id: 3, name: "Sprint Metrics.xlsx", size: "1.2 MB", type: "sheet", date: "Dec 24, 2026" },
  { id: 4, name: "Dashboard Preview.png", size: "560 KB", type: "image", date: "Dec 22, 2026" },
];

export default function DocumentsPage() {
  const [documents, setDocuments] = useState(initialDocuments);
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
  ), [documents, search]);

  function uploadFiles(files: FileList | null) {
    if (!files) return;
    const added = Array.from(files).map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`,
      type: file.type.includes("image") ? "image" :
        file.name.endsWith(".xlsx") ? "sheet" :
        file.name.endsWith(".pdf") ? "pdf" : "doc",
      date: new Date().toLocaleDateString(),
    }));
    setDocuments(prev => [...added, ...prev]);
  }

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
          <p className="text-sm text-zinc-500">Workspace / Documents</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Documents</h1>
          <p className="mt-1 text-sm text-zinc-400">Store and organize your team files.</p>
        </div>
        <button onClick={() => inputRef.current?.click()} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"><Upload size={17} /> Upload files</button>
        <input ref={inputRef} type="file" multiple className="hidden" onChange={e => { uploadFiles(e.target.files); e.target.value = ""; }} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><p className="text-sm text-zinc-400">Total files</p><p className="mt-3 text-3xl font-semibold text-white">{documents.length}</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><p className="text-sm text-zinc-400">PDF documents</p><p className="mt-3 text-3xl font-semibold text-white">{documents.filter(d => d.type === "pdf").length}</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><p className="text-sm text-zinc-400">Images</p><p className="mt-3 text-3xl font-semibold text-white">{documents.filter(d => d.type === "image").length}</p></div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">All documents</h2>
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search files..." className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500" /></div>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {filtered.map(doc => (
            <div key={doc.id} className="flex items-center justify-between gap-3 p-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400"><Icon type={doc.type} /></div>
                <div className="min-w-0"><p className="truncate text-sm font-medium text-white">{doc.name}</p><p className="mt-1 text-xs text-zinc-500">{doc.size} · {doc.date}</p></div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button onClick={() => setDocuments(prev => prev.filter(d => d.id !== doc.id))} className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400" title="Remove file"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="p-12 text-center"><FolderOpen className="mx-auto mb-3 text-zinc-600" size={30} /><p className="text-sm text-zinc-500">No documents found.</p></div>}
        </div>
      </div>
      <p className="text-xs text-zinc-500">Uploaded files are only represented in this page's local state. Persistent file storage and AI document search will be added later.</p>
    </div>
  );
}
