
"use client";

import { useMemo, useState } from "react";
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
} from "lucide-react";

const searchData = [
  {
    id: "p1",
    title: "Website Redesign",
    description: "Redesign the main website and improve user experience.",
    type: "project",
    location: "/projects/1",
    updated: "Updated 2 hours ago",
  },
  {
    id: "p2",
    title: "Mobile Application",
    description: "Build the next version of the mobile application.",
    type: "project",
    location: "/projects/2",
    updated: "Updated yesterday",
  },
  {
    id: "t1",
    title: "Implement project activity API",
    description: "Create API endpoints for project activity tracking.",
    type: "task",
    location: "/tasks/2",
    updated: "Due Jan 4, 2027",
  },
  {
    id: "t2",
    title: "Update dashboard components",
    description: "Improve dashboard cards and responsive layouts.",
    type: "task",
    location: "/tasks/1",
    updated: "Updated 3 hours ago",
  },
  {
    id: "d1",
    title: "Product Requirements Document",
    description: "Product goals and functional specifications.",
    type: "document",
    location: "/documents/1",
    updated: "Updated Dec 28, 2026",
  },
  {
    id: "d2",
    title: "Design System Guidelines",
    description: "Colors, typography and component guidelines.",
    type: "document",
    location: "/documents/2",
    updated: "Updated Dec 26, 2026",
  },
  {
    id: "m1",
    title: "Weekly Product Sync",
    description: "Weekly product development and planning discussion.",
    type: "meeting",
    location: "/meetings/1",
    updated: "Dec 30, 2026",
  },
];

const categories = [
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

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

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
  }, [query, category]);

  const groupedResults = categories
    .filter((item) => item.value === "all")
    .flatMap(() => {
      if (category !== "all") return [];

      return ["project", "task", "document", "meeting"].map((type) => ({
        type,
        items: results.filter((item) => item.type === type),
      }));
    });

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
            {results.length} results
          </span>
        </div>

        {results.length === 0 ? (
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

              const info = typeInfo[group.type as keyof typeof typeInfo];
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
                            {item.description}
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
              const info = typeInfo[item.type as keyof typeof typeInfo];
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
                      {item.description}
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
        Search currently uses sample frontend data. Backend-powered search
        will be added later.
      </p>
    </div>
  );
}
