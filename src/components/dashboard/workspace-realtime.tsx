
"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";

type Props = {
  workspaceId: string;
};

export default function WorkspaceRealtime({ workspaceId }: Props) {
  const router = useRouter();

  const handleEvent = useCallback(() => {
    router.refresh();
  }, [router]);

  useWorkspaceRealtime({
    workspaceId,
    onEvent: handleEvent,
  });

  return null;
}
