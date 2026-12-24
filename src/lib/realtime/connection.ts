import { isAxiosError } from "axios";
import type { ClientOptions, PubSubClient } from "@ably/pubsub-device";
import { logger } from "@/src/lib/logger";
import { realtimeEventSchema, type RealtimeEvent, type RealtimeGrant } from "@/src/shared/realtime";

export interface RealtimeConnectionOptions {
  fetchGrant: () => Promise<RealtimeGrant>;
  /** Loads Ably on demand, so pages without live updates never download it. */
  loadCreateClient: () => Promise<(options: ClientOptions) => PubSubClient>;
  onEvent: (event: RealtimeEvent, userId: string | null) => void;
  /** Events may have been missed (including before the first connection), so everything live must refetch. */
  onGap: () => void;
}

export interface RealtimeConnection {
  close: () => void;
}

/** The server said no, and asking again won't change that: signed out, no access, or not configured. */
function isRefusal(error: unknown): boolean {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  return status === 401 || status === 403 || status === 503;
}

/**
 * One live connection for one identity. Whoever opens it closes it; after that, a pass or a download
 * that arrives late is dropped, so nothing from the previous account reaches the next one.
 */
export function openRealtimeConnection(options: RealtimeConnectionOptions): RealtimeConnection {
  const { fetchGrant, loadCreateClient, onEvent, onGap } = options;
  let closed = false;
  let client: PubSubClient | null = null;
  let grant: RealtimeGrant | null = null;

  const close = () => {
    closed = true;
    client?.close();
    client = null;
  };

  const authCallback: ClientOptions["authCallback"] = async (_params, callback) => {
    try {
      const next = await fetchGrant();
      if (closed) return;
      grant = next;
      callback(null, next.tokenRequest);
    } catch (error) {
      if (closed) return;
      if (isRefusal(error)) {
        logger.warn("Live updates are off: the server refused a pass");
        close();
        return;
      }
      // Ably retries by itself after a failed callback.
      callback("Could not get a live update pass", null);
    }
  };

  const listen = () => {
    if (closed || !client || !grant) return;
    const { channel: name, userId } = grant;
    const channel = client.channels.get(name);

    // `resumed` is false on the first attach too, which covers changes made while the page loaded.
    channel.on(["attached", "update"], (change) => {
      if (!closed && !change.resumed) onGap();
    });
    channel
      .subscribe((message) => {
        if (closed) return;
        const event = realtimeEventSchema.safeParse(message.data);
        if (event.success) onEvent(event.data, userId);
        else logger.warn("Ignored an unknown live update");
      })
      .catch((error) => {
        if (!closed) logger.warn("Could not listen for live updates", { error });
      });
  };

  loadCreateClient()
    .then((createClient) => {
      if (closed) return;
      client = createClient({ authCallback });
      // Later reconnects keep the same channel, which Ably re-attaches.
      client.connection.once("connected", listen);
    })
    .catch((error) => {
      if (!closed) logger.warn("Could not load live updates", { error });
    });

  return { close };
}
