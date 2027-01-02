
"use client";

import { useEffect } from "react";
import { getPusherClient } from "@/lib/pusher-client";

type WorkspaceRealtimeProps = {
  workspaceId: string;
  onEvent?: (event: string, data: unknown) => void;
};

const events = [
  "task.created",
  "task.updated",
  "task.deleted",
  "project.created",
  "project.updated",
  "project.deleted",
  "comment.created",
  "comment.updated",
  "comment.deleted",
  "meeting.created",
  "meeting.updated",
  "meeting.deleted",
  "document.uploaded",
  "document.deleted",
  "member.added",
  "member.updated",
  "member.removed",
  "notification.created",
];

export function useWorkspaceRealtime({
  workspaceId,
  onEvent,
}: WorkspaceRealtimeProps) {
  useEffect(() => {
    if (!workspaceId) return;

    const pusherClient = getPusherClient();

    if (!pusherClient) return;

    const channelName = `private-workspace-${workspaceId}`;
    const channel = pusherClient.subscribe(channelName);

    const handleEvent = (data: unknown, eventName: string) => {
      onEvent?.(eventName, data);
    };

    events.forEach((eventName) => {
      channel.bind(eventName, (data: unknown) => {
        handleEvent(data, eventName);
      });
    });

    return () => {
      events.forEach((eventName) => {
        channel.unbind(eventName);
      });

      pusherClient.unsubscribe(channelName);
    };
  }, [workspaceId, onEvent]);
}
