
"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  MoreHorizontal,
  Mail,
  ShieldCheck,
  Users,
  X,
  UserPlus,
  Loader2,
  RefreshCw,
  Crown,
  Trash2,
} from "lucide-react";

type Role = "owner" | "admin" | "member";

type Member = {
  _id: string;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
  role: Role;
  joinedAt?: string;
  createdAt: string;
};

type Invitation = {
  _id: string;
  email: string;
  role: "admin" | "member";
  status: "pending";
  expiresAt: string;
  createdAt: string;
};

type Workspace = {
  _id: string;
  name: string;
};

function getPayload(data: any) {
  return data?.data ?? data;
}

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "TM"
  );
}

function formatDate(date?: string) {
  if (!date) return "Recently joined";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TeamPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<Role>("member");

  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTeam = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const workspaceResponse = await fetch("/api/workspaces");

      const workspaceBody = await workspaceResponse.json();

      if (!workspaceResponse.ok) {
        throw new Error(
          workspaceBody.message || "Failed to load workspaces"
        );
      }

      const workspaceData = getPayload(workspaceBody);
      const workspaces: Workspace[] = workspaceData.workspaces || [];

      if (!workspaces.length) {
        setWorkspace(null);
        setMembers([]);
        setInvitations([]);
        return;
      }

      const selectedWorkspace = workspaces[0];
      setWorkspace(selectedWorkspace);

      const response = await fetch(
        `/api/workspaces/${selectedWorkspace._id}/members?page=1&limit=100`
      );

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message || "Failed to load team members");
      }

      const data = getPayload(body);

      setMembers(data.members || []);
      setInvitations(data.pendingInvitations || []);
      setCurrentUserRole(data.currentUserRole || "member");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const filteredMembers = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return members;

    return members.filter((member) =>
      `${member.user.name} ${member.user.email} ${member.role}`
        .toLowerCase()
        .includes(query)
    );
  }, [members, search]);

  const filteredInvitations = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return invitations;

    return invitations.filter((invitation) =>
      `${invitation.email} ${invitation.role}`
        .toLowerCase()
        .includes(query)
    );
  }, [invitations, search]);

  const canInvite = ["owner", "admin"].includes(currentUserRole);
  const canChangeRoles = currentUserRole === "owner";
  const canRemoveMembers = ["owner", "admin"].includes(currentUserRole);

  async function inviteMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!workspace || !email.trim()) return;

    try {
      setSubmitting(true);
      setError("");
      setNotice("");

      const response = await fetch(
        `/api/workspaces/${workspace._id}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send invitation");
      }

      setEmail("");
      setRole("member");
      setShowInvite(false);

      setNotice(
        data.emailSent
          ? "Invitation sent successfully."
          : "Invitation created, but the email could not be sent."
      );

      await loadTeam();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send invitation"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function updateMemberRole(
    memberId: string,
    newRole: "admin" | "member"
  ) {
    if (!workspace) return;

    try {
      setActionId(memberId);
      setError("");
      setNotice("");

      const response = await fetch(
        `/api/workspaces/${workspace._id}/members/${memberId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update role");
      }

      setNotice("Member role updated successfully.");
      await loadTeam();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update role"
      );
    } finally {
      setActionId(null);
    }
  }

  async function removeMember(member: Member) {
    if (!workspace) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.user.name} from this workspace?`
    );

    if (!confirmed) return;

    try {
      setActionId(member._id);
      setError("");
      setNotice("");

      const response = await fetch(
        `/api/workspaces/${workspace._id}/members/${member._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove member");
      }

      setNotice("Member removed successfully.");
      await loadTeam();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove member"
      );
    } finally {
      setActionId(null);
    }
  }

  const activeCount = members.length;
  const pendingCount = invitations.length;
  const totalCount = activeCount + pendingCount;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <Loader2 size={20} className="animate-spin text-violet-400" />
          Loading team members...
        </div>
      </div>
    );
  }

  if (!workspace && !error) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-10 text-center">
        <Users size={32} className="mx-auto text-zinc-500" />
        <h2 className="mt-4 text-lg font-semibold text-white">
          No workspace found
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Create a workspace before managing team members.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-zinc-500">
            {workspace?.name || "Workspace"} / Team
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-white">
            Team members
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Manage your workspace members and permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadTeam}
            className="rounded-xl border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white"
            title="Refresh team"
          >
            <RefreshCw size={17} />
          </button>

          {canInvite && (
            <button
              onClick={() => setShowInvite(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
            >
              <UserPlus size={17} />
              Invite member
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <span>{notice}</span>
          <button onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Total members</p>
            <Users size={18} className="text-violet-400" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {totalCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Active members</p>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Pending invites</p>
            <Mail size={18} className="text-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {pendingCount}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">All members</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Workspace members and pending invitations
            </p>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="w-full rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none transition focus:border-violet-500 sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-4 font-medium">Member</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((member) => {
                const isOwner = member.role === "owner";
                const isAdmin = member.role === "admin";

                const canRemove =
                  canRemoveMembers &&
                  !isOwner &&
                  !(currentUserRole === "admin" && isAdmin);

                return (
                  <tr
                    key={member._id}
                    className="border-t border-white/[0.05]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-500/15 text-xs font-semibold text-violet-300">
                          {member.user.image ? (
                            <img
                              src={member.user.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(member.user.name)
                          )}
                        </div>

                        <div>
                          <p className="font-medium text-white">
                            {member.user.name}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-500">
                            {member.user.email || "Email unavailable"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {isOwner ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-300">
                          <Crown size={14} />
                          Owner
                        </span>
                      ) : canChangeRoles ? (
                        <select
                          value={member.role}
                          disabled={actionId === member._id}
                          onChange={(e) =>
                            updateMemberRole(
                              member._id,
                              e.target.value as "admin" | "member"
                            )
                          }
                          className="rounded-lg border border-white/10 bg-[#0b0c12] px-2.5 py-1.5 text-xs text-zinc-200 outline-none focus:border-violet-500 disabled:opacity-50"
                        >
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                        </select>
                      ) : (
                        <span className="text-zinc-300 capitalize">
                          {member.role}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-400">
                        Active
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {actionId === member._id ? (
                        <Loader2
                          size={18}
                          className="animate-spin text-violet-400"
                        />
                      ) : canRemove ? (
                        <button
                          onClick={() => removeMember(member)}
                          title="Remove member"
                          className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredInvitations.map((invitation) => (
                <tr
                  key={invitation._id}
                  className="border-t border-white/[0.05]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-300">
                        <Mail size={17} />
                      </div>

                      <div>
                        <p className="font-medium text-white">
                          {invitation.email}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          Invited {formatDate(invitation.createdAt)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-zinc-300 capitalize">
                    {invitation.role}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs text-amber-400">
                      Pending
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-xs text-zinc-600">—</span>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 &&
                filteredInvitations.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-zinc-500"
                    >
                      {search
                        ? "No matching members or invitations found."
                        : "No members or pending invitations yet."}
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>
      </div>

      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={inviteMember}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Invite team member
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Invite someone to {workspace?.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="text-zinc-400 transition hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm text-zinc-300">
              Email address
            </label>

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Workspace role
            </label>

            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "admin" | "member")
              }
              className="mb-6 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                disabled={submitting}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || !email.trim()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send invitation"
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
