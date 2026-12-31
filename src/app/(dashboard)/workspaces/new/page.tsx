
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Users,
  Lock,
  Globe,
  Plus,
  X,
  Sparkles,
  FolderKanban,
  Building2,
  Rocket,
  AlertCircle,
} from "lucide-react";

export default function CreateWorkspacePage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [workspaceType, setWorkspaceType] = useState<"personal" | "team">("team");
  const [members, setMembers] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState("");
  const [inviteErrors, setInviteErrors] = useState<string[]>([]);
  const [inviteCount, setInviteCount] = useState(0);

  const addMember = () => {
    const value = email.trim().toLowerCase();

    if (
      !value ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
      members.includes(value)
    ) {
      return;
    }

    setMembers((prev) => [...prev, value]);
    setEmail("");
  };

  const removeMember = (value: string) => {
    setMembers((prev) => prev.filter((item) => item !== value));
  };

  const createWorkspace = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || loading) return;

    setLoading(true);
    setError("");
    setInviteErrors([]);

    try {
      const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          type: workspaceType,
          visibility,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create workspace");
      }

      const workspace = data.workspace;

      if (!workspace?._id) {
        throw new Error("Workspace created, but workspace ID was not returned.");
      }

      const failedInvites: string[] = [];
      let successfulInvites = 0;

      for (const memberEmail of members) {
        try {
          const inviteResponse = await fetch(
            `/api/workspaces/${workspace._id}/members`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: memberEmail,
                role: "member",
              }),
            }
          );

          if (!inviteResponse.ok) {
            const inviteData = await inviteResponse.json();
            failedInvites.push(
              `${memberEmail}: ${inviteData.message || "Invitation failed"}`
            );
          } else {
            successfulInvites++;
          }
        } catch {
          failedInvites.push(`${memberEmail}: Network error`);
        }
      }

      setInviteCount(successfulInvites);
      setInviteErrors(failedInvites);
      setCreated(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7 pb-12">
      <button
        onClick={() => router.push("/workspaces")}
        className="flex items-center gap-2 text-sm text-zinc-500 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to workspaces
      </button>

      {!created ? (
        <>
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <Sparkles size={23} />
            </div>

            <h1 className="text-2xl font-semibold text-white sm:text-3xl">
              Create a workspace
            </h1>

            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Set up a shared space where your team can collaborate,
              manage projects and get work done.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-violet-500/15 bg-violet-500/[0.05] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <Rocket size={19} />
            </div>
            <div>
              <p className="text-sm font-medium text-white">
                Your team&apos;s new home
              </p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">
                Projects, tasks, meetings and documents — all organized
                in one workspace.
              </p>
            </div>
          </div>

          <form
            onSubmit={createWorkspace}
            className="space-y-7 rounded-2xl border border-white/[0.07] bg-[#111118] p-5 sm:p-7"
          >
            <section>
              <div className="mb-5 flex items-center gap-2">
                <Building2 size={17} className="text-violet-400" />
                <h2 className="font-semibold text-white">
                  Basic information
                </h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Workspace name <span className="text-red-400">*</span>
                  </label>

                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Product Development"
                    maxLength={100}
                    className="w-full rounded-xl border border-white/10 bg-[#191922] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                  />

                  <p className="mt-2 text-xs text-zinc-600">
                    Choose a name your team will recognize.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Description
                  </label>

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will your team work on here?"
                    rows={3}
                    maxLength={250}
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#191922] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                  />

                  <p className="mt-2 text-right text-xs text-zinc-600">
                    {description.length}/250
                  </p>
                </div>
              </div>
            </section>

            <div className="border-t border-white/[0.07]" />

            <section>
              <div className="mb-4 flex items-center gap-2">
                <FolderKanban size={17} className="text-violet-400" />
                <h2 className="font-semibold text-white">Workspace type</h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    value: "personal",
                    label: "Personal Workspace",
                    description: "Organize your individual work and projects.",
                  },
                  {
                    value: "team",
                    label: "Team Workspace",
                    description: "Collaborate with your team and manage projects.",
                  },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      setWorkspaceType(item.value as "personal" | "team")
                    }
                    className={`rounded-xl border p-4 text-left transition ${
                      workspaceType === item.value
                        ? "border-violet-500/50 bg-violet-500/[0.08]"
                        : "border-white/[0.07] bg-[#191922] hover:border-white/20"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-white">
                        {item.label}
                      </span>

                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          workspaceType === item.value
                            ? "border-violet-500 bg-violet-500 text-white"
                            : "border-zinc-600"
                        }`}
                      >
                        {workspaceType === item.value && <Check size={10} />}
                      </span>
                    </div>

                    <p className="text-xs leading-5 text-zinc-500">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            <div className="border-t border-white/[0.07]" />

            <section>
              <div className="mb-4 flex items-center gap-2">
                <Lock size={17} className="text-violet-400" />
                <h2 className="font-semibold text-white">
                  Workspace visibility
                </h2>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                    visibility === "private"
                      ? "border-violet-500/50 bg-violet-500/[0.06]"
                      : "border-white/[0.07] bg-[#191922]"
                  }`}
                >
                  <Lock size={18} className="mt-0.5 text-violet-400" />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">Private</p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      Only invited members can access this workspace.
                    </p>
                  </div>

                  {visibility === "private" && (
                    <Check size={17} className="text-violet-400" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                    visibility === "public"
                      ? "border-violet-500/50 bg-violet-500/[0.06]"
                      : "border-white/[0.07] bg-[#191922]"
                  }`}
                >
                  <Globe size={18} className="mt-0.5 text-violet-400" />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">Public</p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      Workspace visibility is available to workspace members.
                    </p>
                  </div>

                  {visibility === "public" && (
                    <Check size={17} className="text-violet-400" />
                  )}
                </button>
              </div>
            </section>

            <div className="border-t border-white/[0.07]" />

            <section>
              <div className="mb-4 flex items-center gap-2">
                <Users size={17} className="text-violet-400" />
                <h2 className="font-semibold text-white">
                  Invite team members
                </h2>
                <span className="text-xs text-zinc-600">Optional</span>
              </div>

              <p className="mb-4 text-xs leading-5 text-zinc-500">
                Add email addresses of people you want to collaborate with.
              </p>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addMember();
                    }
                  }}
                  placeholder="name@example.com"
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#191922] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />

                <button
                  type="button"
                  onClick={addMember}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300 hover:bg-white/5"
                >
                  <Plus size={16} />
                  Add member
                </button>
              </div>

              {members.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {members.map((member) => (
                    <span
                      key={member}
                      className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#191922] px-3 py-2 text-xs text-zinc-300"
                    >
                      {member}

                      <button
                        type="button"
                        onClick={() => removeMember(member)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </section>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <div className="border-t border-white/[0.07]" />

            <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => router.push("/workspaces")}
                disabled={loading}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-400 hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!name.trim() || loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create workspace"}
                {!loading && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="rounded-2xl border border-white/[0.07] bg-[#111118] px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Check size={30} />
          </div>

          <h1 className="text-2xl font-semibold text-white">
            Workspace created successfully!
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-zinc-500">
            <span className="font-medium text-white">{name}</span> is ready.
            Your workspace has been saved successfully.
          </p>

          <div className="mx-auto mt-6 max-w-sm rounded-xl border border-white/[0.07] bg-[#191922] p-4 text-left">
            <p className="text-xs text-zinc-500">Workspace details</p>

            <p className="mt-2 text-sm font-medium text-white">{name}</p>

            <p className="mt-1 text-xs capitalize text-zinc-500">
              {workspaceType} · {visibility}
            </p>

            <p className="mt-2 text-xs text-zinc-400">
              {inviteCount} of {members.length} invitations sent successfully.
            </p>
          </div>

          {inviteErrors.length > 0 && (
            <div className="mx-auto mt-5 max-w-sm rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-left">
              <p className="mb-2 text-sm font-medium text-amber-400">
                Some invitations could not be sent
              </p>

              {inviteErrors.map((item) => (
                <p key={item} className="mt-1 break-words text-xs text-zinc-400">
                  {item}
                </p>
              ))}
            </div>
          )}

          <button
            onClick={() => router.push("/workspaces")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500"
          >
            Go to workspaces
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
