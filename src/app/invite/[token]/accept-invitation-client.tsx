
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  Users,
  XCircle,
  Sparkles,
} from "lucide-react";

type Invitation = {
  email: string;
  role: "admin" | "member";
  expiresAt: string;
  workspaceName: string;
};

export default function AcceptInvitationClient({
  token,
}: {
  token: string;
}) {
  const router = useRouter();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function fetchInvitation() {
      try {
        const response = await fetch(`/api/invitations/${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Invalid invitation");
        }

        setInvitation(data.invitation);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load invitation"
        );
      } finally {
        setLoading(false);
      }
    }

    if (token) fetchInvitation();
  }, [token]);

  async function handleAccept() {
    setAccepting(true);
    setError("");

    try {
      const response = await fetch(`/api/invitations/${token}`, {
        method: "POST",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push(
          `/login?callbackURL=${encodeURIComponent(`/invite/${token}`)}`
        );
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to accept invitation");
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setAccepting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading invitation...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-500/20">
            <Sparkles className="h-7 w-7 text-violet-400" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            TeamOS AI
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Your team's workspace, all in one place.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 sm:p-8 shadow-2xl">
          {success ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h2 className="mt-4 text-xl font-semibold">
                Invitation accepted!
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                You are now a member of {invitation?.workspaceName}.
              </p>
              <p className="mt-5 text-xs text-zinc-500">
                Redirecting to your dashboard...
              </p>
            </div>
          ) : error && !invitation ? (
            <div className="py-6 text-center">
              <XCircle className="mx-auto h-12 w-12 text-red-400" />
              <h2 className="mt-4 text-xl font-semibold">
                Invitation unavailable
              </h2>
              <p className="mt-2 text-sm text-zinc-400">{error}</p>
              <Link
                href="/login"
                className="mt-6 inline-flex text-sm text-violet-400 hover:text-violet-300"
              >
                Go to login <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          ) : invitation ? (
            <>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10">
                  <Users className="h-6 w-6 text-violet-400" />
                </div>

                <h2 className="text-xl font-semibold">
                  You&apos;re invited!
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  You have been invited to join a workspace on TeamOS AI.
                </p>
              </div>

              <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-zinc-500">WORKSPACE</p>
                <h3 className="mt-1 text-lg font-semibold">
                  {invitation.workspaceName}
                </h3>

                <div className="mt-5 space-y-3">
                  <div>
                    <p className="text-xs text-zinc-500">Invited email</p>
                    <p className="mt-1 text-sm text-zinc-200 break-all">
                      {invitation.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500">Your role</p>
                    <p className="mt-1 text-sm capitalize text-zinc-200">
                      {invitation.role}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500">Invitation expires</p>
                    <p className="mt-1 text-sm text-zinc-200">
                      {new Date(invitation.expiresAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <p className="mt-4 text-sm text-red-400">{error}</p>
              )}

              <button
                onClick={handleAccept}
                disabled={accepting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {accepting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Accepting invitation...
                  </>
                ) : (
                  <>
                    Accept Invitation
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-zinc-500">
                <LockKeyhole className="h-3.5 w-3.5" />
                Only the invited email can accept this invitation.
              </div>
            </>
          ) : null}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          © 2027 TeamOS AI. All rights reserved.
        </p>
      </div>
    </main>
  );
}
