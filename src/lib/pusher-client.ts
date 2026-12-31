
"use client";

import Pusher from "pusher-js";

let pusherClient: Pusher | null = null;

export function getPusherClient() {
  if (!process.env.NEXT_PUBLIC_PUSHER_KEY) {
    return null;
  }

  if (!pusherClient) {
    pusherClient = new Pusher(
      process.env.NEXT_PUBLIC_PUSHER_KEY,
      {
        cluster:
          process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "ap2",
        channelAuthorization: {
          endpoint: "/api/pusher/auth",
          transport: "ajax",
        },
      }
    );
  }

  return pusherClient;
}
