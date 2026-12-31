
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPusherClient } from "@/lib/pusher-client";

interface WorkspaceRealtimeProps {
  workspaceId: string;
}

export default function WorkspaceRealtime({
  workspaceId,
}: WorkspaceRealtimeProps) {
  const router = useRouter();

  useEffect(() => {
    const pusher = getPusherClient();

    if (!pusher || !workspaceId) return;

    const channelName = `private-workspace-${workspaceId}`;
    const channel = pusher.subscribe(channelName);

    const handleUpdate = () => {
      router.refresh();
    };

    channel.bind_global(handleUpdate);

    return () => {
      channel.unbind_global(handleUpdate);
      pusher.unsubscribe(channelName);
    };
  }, [workspaceId, router]);

  return null;
}
