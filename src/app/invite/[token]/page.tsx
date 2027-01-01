
import { Suspense } from "react";
import AcceptInvitationClient from "./accept-invitation-client";

export const instant = false;

export default async function AcceptInvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090b] flex items-center justify-center text-zinc-400">
          Loading invitation...
        </main>
      }
    >
      <AcceptInvitationClient token={token} />
    </Suspense>
  );
}
