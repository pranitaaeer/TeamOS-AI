
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  X,
  FolderKanban,
  CheckSquare,
  FileText,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  Command,
  AlertCircle,
} from "lucide-react";

type SearchType = "project" | "task" | "document" | "meeting";
type Category = "all" | SearchType;

type SearchItem = {
  id: string;
  title: string;
  description: string;
  type: SearchType;
  location: string;
  updated: string;
};

type ApiRecord = Record<string, unknown>;

const categories: { label: string; value: Category }[] = [
  { label: "All", value: "all" },
  { label: "Projects", value: "project" },
  { label: "Tasks", value: "task" },
  { label: "Documents", value: "document" },
  { label: "Meetings", value: "meeting" },
];

const typeInfo = {
  project: {
    label: "Project",
    icon: FolderKanban,
    color: "bg-blue-500/10 text-blue-400",
  },
  task: {
    label: "Task",
    icon: CheckSquare,
    color: "bg-emerald-500/10 text-emerald-400",
  },
  document: {
    label: "Document",
    icon: FileText,
    color: "bg-amber-500/10 text-amber-400",
  },
  meeting: {
    label: "Meeting",
    icon: CalendarDays,
    color: "bg-violet-500/10 text-violet-400",
  },
};

function unwrap(data: ApiRecord): ApiRecord {
  if (
    data.data &&
    typeof data.data === "object" &&
    !Array.isArray(data.data)
  ) {
    return data.data as ApiRecord;
  }

  return data;
}

function getString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function getId(value: unknown): string {
  if (typeof value === "string") return value;

  if (value && typeof value === "object") {
    const record = value as ApiRecord;

    if (typeof record._id === "string") return record._id;
    if (typeof record.toString === "function") {
      const result = String(value);
      if (result !== "[object Object]") return result;
    }
  }

  return "";
}

function formatUpdated(value: unknown): string {
  if (!value) return "Recently added";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return "Recently added";

  return `Updated ${date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function normalizeRecords(
  records: unknown,
  type: SearchType
): SearchItem[] {
  if (!Array.isArray(records)) return [];

  return records
    .map((raw): SearchItem | null => {
      if (!raw || typeof raw !== "object") return null;

      const item = raw as ApiRecord;
      const id = getId(item._id);

      if (!id) return null;

      const title =
        type === "document"
          ? getString(item.name)
          : getString(item.title);

      if (!title) return null;

      const description = getString(item.description);

      const location = `/${type === "document" ? "documents" : `${type}s`}/${id}`;

      return {
        id,
        title,
        description,
        type,
        location,
        updated: formatUpdated(
          item.updatedAt || item.createdAt || item.startAt
        ),
      };
    })
    .filter((item): item is SearchItem => item !== null);
}

async function fetchJson(url: string): Promise<ApiRecord> {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      getString(data.message, "Failed to fetch workspace data")
    );
  }

  return unwrap(data as ApiRecord);
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [searchData, setSearchData] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadSearchData = async () => {
      setLoading(true);
      setError("");

      try {
        const workspaceResponse = await fetchJson("/api/workspaces");

        const workspaces = workspaceResponse.workspaces;

        if (!Array.isArray(workspaces) || workspaces.length === 0) {
          if (!cancelled) {
            setSearchData([]);
            setLoading(false);
          }
          return;
        }

        const workspace = workspaces[0] as ApiRecord;
        const workspaceId = getId(workspace._id);

        if (!workspaceId) {
          throw new Error("Workspace ID not found.");
        }

        const encodedId = encodeURIComponent(workspaceId);

        const [
          projectsResponse,
          tasksResponse,
          documentsResponse,
          meetingsResponse,
        ] = await Promise.all([
          fetchJson(`/api/projects?workspaceId=${encodedId}`),
          fetchJson(`/api/tasks?workspaceId=${encodedId}`),
          fetchJson(
            `/api/documents?workspaceId=${encodedId}&page=1&limit=100`
          ),
          fetchJson(
            `/api/meetings?workspaceId=${encodedId}&page=1&limit=100`
          ),
        ]);

        const projects = normalizeRecords(
          projectsResponse.projects,
          "project"
        );

        const tasks = normalizeRecords(tasksResponse.tasks, "task");

        const documents = normalizeRecords(
          documentsResponse.documents,
          "document"
        );

        const meetings = normalizeRecords(
          meetingsResponse.meetings,
          "meeting"
        );

        if (!cancelled) {
          setSearchData([
            ...projects,
            ...tasks,
            ...documents,
            ...meetings,
          ]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load workspace search data."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSearchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return searchData.filter((item) => {
      const matchesCategory =
        category === "all" || item.type === category;

      const matchesQuery =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [query, category, searchData]);

  const groupedResults = useMemo(() => {
    if (category !== "all") return [];

    return (["project", "task", "document", "meeting"] as SearchType[]).map(
      (type) => ({
        type,
        items: results.filter((item) => item.type === type),
      })
    );
  }, [category, results]);

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      <div>
        <div className="mb-2 flex items-center gap-2 text-violet-400">
          <Search size={17} />
          <span className="text-xs font-medium uppercase tracking-wider">
            Workspace search
          </span>
        </div>

        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          Search everything
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Find projects, tasks, documents and meetings in one place.
        </p>
      </div>

      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for anything..."
          className="h-14 w-full rounded-2xl border border-white/10 bg-[#111118] pl-12 pr-24 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
        />

        {query ? (
          <button
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-500 hover:bg-white/5 hover:text-white"
          >
            <X size={17} />
          </button>
        ) : (
          <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[10px] text-zinc-500">
            <Command size={11} />
            Search
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item.value}
            onClick={() => setCategory(item.value)}
            className={`rounded-xl px-4 py-2.5 text-xs font-medium transition ${
              category === item.value
                ? "bg-violet-600 text-white"
                : "border border-white/[0.07] bg-[#111118] text-zinc-400 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-white">
            {query ? "Search results" : "Workspace content"}
          </h2>

          <span className="text-xs text-zinc-500">
            {loading ? "Loading..." : `${results.length} results`}
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] px-5 py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-violet-500/20 border-t-violet-500" />
            <p className="mt-4 text-sm text-zinc-500">
              Loading workspace content...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-[#111118] px-5 py-12 text-center">
            <AlertCircle className="mx-auto text-red-400" size={25} />
            <h3 className="mt-3 font-medium text-white">
              Could not load search data
            </h3>
            <p className="mt-2 text-sm text-zinc-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-violet-500"
            >
              Retry
            </button>
          </div>
        ) : searchData.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500">
              <Search size={24} />
            </div>
            <h3 className="font-medium text-white">
              No workspace content yet
            </h3>
            <p className="mt-2 text-sm text-zinc-500">
              Create projects, tasks, documents or meetings to see them here.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#111118] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500">
              <Search size={24} />
            </div>
            <h3 className="font-medium text-white">No results found</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Try a different keyword or category.
            </p>
          </div>
        ) : category === "all" ? (
          <div className="space-y-7">
            {groupedResults.map((group) => {
              if (group.items.length === 0) return null;

              const info = typeInfo[group.type];
              const Icon = info.icon;

              return (
                <section key={group.type}>
                  <div className="mb-3 flex items-center gap-2">
                    <Icon size={15} className="text-zinc-500" />
                    <h3 className="text-sm font-medium text-zinc-300">
                      {info.label}s
                    </h3>
                    <span className="text-xs text-zinc-600">
                      {group.items.length}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111118]">
                    {group.items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.location}
                        className="flex items-center gap-4 border-b border-white/[0.05] p-4 transition last:border-0 hover:bg-white/[0.025]"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${info.color}`}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">
                            {item.title}
                          </p>
                          <p className="mt-1 truncate text-xs text-zinc-500">
                            {item.description || info.label}
                          </p>
                          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-600">
                            <Clock3 size={11} />
                            {item.updated}
                          </p>
                        </div>

                        <ArrowUpRight
                          size={17}
                          className="shrink-0 text-zinc-600"
                        />
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111118]">
            {results.map((item) => {
              const info = typeInfo[item.type];
              const Icon = info.icon;

              return (
                <Link
                  key={item.id}
                  href={item.location}
                  className="flex items-center gap-4 border-b border-white/[0.05] p-4 last:border-0 hover:bg-white/[0.025]"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${info.color}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {item.description || info.label}
                    </p>
                    <p className="mt-2 text-[11px] text-zinc-600">
                      {item.updated}
                    </p>
                  </div>

                  <ArrowUpRight size={17} className="text-zinc-600" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-zinc-600">
        Search results are loaded from your workspace data.
      </p>
    </div>
  );
}
