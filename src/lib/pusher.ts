
import Pusher from "pusher";

export const pusherServer =
  process.env.PUSHER_APP_ID &&
  process.env.PUSHER_KEY &&
  process.env.PUSHER_SECRET &&
  process.env.PUSHER_CLUSTER
    ? new Pusher({
        appId: process.env.PUSHER_APP_ID,
        key: process.env.PUSHER_KEY,
        secret: process.env.PUSHER_SECRET,
        cluster: process.env.PUSHER_CLUSTER,
        useTLS: true,
      })
    : null;

export async function broadcastWorkspaceEvent(
  workspaceId: string,
  event: string,
  data: Record<string, unknown>
) {
  if (!pusherServer) {
    return;
  }

  await pusherServer.trigger(
    `private-workspace-${workspaceId}`,
    event,
    data
  );
}
