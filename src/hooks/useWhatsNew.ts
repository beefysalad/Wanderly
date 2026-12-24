import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { WhatsNewFeature } from "@/src/app/config/whats-new";
import api from "@/src/lib/axios";
import { logger } from "@/src/lib/logger";
import { queryKeys } from "./queryKeys";
import { useCurrentUserDB, useUpdateProfile } from "./useProfile";

interface WhatsNewConfig {
  version?: string;
  features?: WhatsNewFeature[];
}

/** The "What's new" modal: open when the published version is newer than the one this user last saw. */
export function useWhatsNew(signedIn: boolean) {
  const [dismissed, setDismissed] = useState(false);
  const { data: dbUser } = useCurrentUserDB();
  const updateProfile = useUpdateProfile();
  const { data: config } = useQuery<WhatsNewConfig | null>({
    queryKey: queryKeys.whatsNew,
    queryFn: async () => (await api.get<WhatsNewConfig | null>("/config/whats-new")).data,
    enabled: signedIn,
  });

  const version = config?.version;
  const show = signedIn && !dismissed && !!version && !!dbUser && dbUser.lastSeenWhatsNew !== version;

  const close = () => {
    setDismissed(true);
    if (!version) return;
    updateProfile.mutate(
      { lastSeenWhatsNew: version },
      { onError: (error) => logger.error("Failed to save the What's new version", error) },
    );
  };

  return { show, features: config?.features ?? [], close };
}
